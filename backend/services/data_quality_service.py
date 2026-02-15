"""
Data Quality Analysis Service
Analyzes datasets for quality issues and provides insights
"""

import pandas as pd
from db.database import get_connection
from datetime import datetime, timedelta


def analyze_data_quality(dataset_id: int):
    """Analyze dataset for quality issues"""
    conn = get_connection()
    
    # Get dataset info
    dataset = conn.execute(
        "SELECT * FROM datasets WHERE id = ?", (dataset_id,)
    ).fetchone()
    
    if not dataset:
        return {"error": "Dataset not found"}
    
    # Get all data points
    data_points = conn.execute("""
        SELECT dp.date, i.name as item_name, dp.value, i.id as item_id
        FROM data_points dp
        JOIN items i ON dp.item_id = i.id
        WHERE i.dataset_id = ?
        ORDER BY dp.date, i.name
    """, (dataset_id,)).fetchall()
    
    if not data_points:
        return {"error": "No data points found"}
    
    # Convert to DataFrame for analysis
    df = pd.DataFrame(data_points, columns=['date', 'item_name', 'value', 'item_id'])
    
    # Analysis results
    issues = []
    stats = {}
    
    # 1. Missing values
    missing_count = df['value'].isna().sum()
    if missing_count > 0:
        issues.append({
            "type": "missing_values",
            "severity": "high" if missing_count > len(df) * 0.1 else "medium",
            "count": int(missing_count),
            "message": f"Found {missing_count} missing values ({missing_count/len(df)*100:.1f}%)",
            "action": "remove_missing"
        })
    
    # 2. Duplicate rows
    duplicates = df.duplicated(subset=['date', 'item_id']).sum()
    if duplicates > 0:
        issues.append({
            "type": "duplicates",
            "severity": "high",
            "count": int(duplicates),
            "message": f"Found {duplicates} duplicate date-item combinations",
            "action": "remove_duplicates"
        })
    
    # 3. Date gaps
    df['date'] = pd.to_datetime(df['date'])
    date_range = pd.date_range(df['date'].min(), df['date'].max(), freq='MS')
    expected_dates = len(date_range)
    actual_dates = df['date'].nunique()
    if actual_dates < expected_dates:
        missing_dates = expected_dates - actual_dates
        issues.append({
            "type": "date_gaps",
            "severity": "medium",
            "count": int(missing_dates),
            "message": f"Missing {missing_dates} dates in the time series",
            "action": "fill_date_gaps"
        })
    
    # 4. Outliers (using IQR method)
    Q1 = df['value'].quantile(0.25)
    Q3 = df['value'].quantile(0.75)
    IQR = Q3 - Q1
    outliers_df = df[(df['value'] < Q1 - 3*IQR) | (df['value'] > Q3 + 3*IQR)].copy()
    if len(outliers_df) > 0:
        # Calculate z-score for outliers
        mean_val = df['value'].mean()
        std_val = df['value'].std()
        outliers_df['z_score'] = abs((outliers_df['value'] - mean_val) / std_val)
        
        issues.append({
            "type": "outliers",
            "severity": "low",
            "count": int(len(outliers_df)),
            "message": f"Found {len(outliers_df)} potential outliers",
            "action": "review_outliers",
            "details": get_outlier_details(outliers_df, Q1, Q3, IQR)
        })
    
    # Statistics
    stats = {
        "total_rows": int(len(df)),
        "total_items": int(df['item_id'].nunique()),
        "date_range": {
            "min": df['date'].min().strftime('%Y-%m-%d'),
            "max": df['date'].max().strftime('%Y-%m-%d')
        },
        "value_stats": {
            "min": float(df['value'].min()) if not df['value'].isna().all() else None,
            "max": float(df['value'].max()) if not df['value'].isna().all() else None,
            "mean": float(df['value'].mean()) if not df['value'].isna().all() else None,
            "median": float(df['value'].median()) if not df['value'].isna().all() else None
        },
        "completeness": float((1 - missing_count / len(df)) * 100) if len(df) > 0 else 0
    }
    
    # Overall quality score (0-100)
    quality_score = 100
    if missing_count > 0:
        quality_score -= min(30, (missing_count / len(df)) * 100)
    if duplicates > 0:
        quality_score -= min(20, (duplicates / len(df)) * 100)
    if len(outliers_df) > 0:
        quality_score -= min(10, (len(outliers_df) / len(df)) * 50)
    
    return {
        "dataset_id": dataset_id,
        "quality_score": round(quality_score, 1),
        "issues": issues,
        "statistics": stats,
        "suggestions": generate_suggestions(issues)
    }


def get_data_preview(dataset_id: int, page: int = 1, page_size: int = 50):
    """Get paginated data preview"""
    conn = get_connection()
    
    offset = (page - 1) * page_size
    
    # Get total count
    total = conn.execute("""
        SELECT COUNT(*) as count
        FROM data_points dp
        JOIN items i ON dp.item_id = i.id
        WHERE i.dataset_id = ?
    """, (dataset_id,)).fetchone()['count']
    
    # Get paginated data
    rows = conn.execute("""
        SELECT dp.date, i.name as item_name, dp.value, i.id as item_id
        FROM data_points dp
        JOIN items i ON dp.item_id = i.id
        WHERE i.dataset_id = ?
        ORDER BY dp.date DESC, i.name
        LIMIT ? OFFSET ?
    """, (dataset_id, page_size, offset)).fetchall()
    
    return {
        "data": [dict(row) for row in rows],
        "pagination": {
            "page": page,
            "page_size": page_size,
            "total": total,
            "total_pages": (total + page_size - 1) // page_size
        }
    }


def get_outlier_details(outliers_df, Q1, Q3, IQR):
    """Get detailed outlier information grouped by item"""
    # Summary statistics
    summary = {
        "total_count": int(len(outliers_df)),
        "lower_bound": float(Q1 - 3*IQR),
        "upper_bound": float(Q3 + 3*IQR),
        "affected_items": int(outliers_df['item_name'].nunique())
    }
    
    # Top 10 most extreme outliers
    top_outliers = outliers_df.nlargest(10, 'z_score')[['date', 'item_name', 'value', 'z_score']].to_dict('records')
    for outlier in top_outliers:
        outlier['date'] = outlier['date'].strftime('%Y-%m-%d')
        outlier['value'] = float(outlier['value'])
        outlier['z_score'] = float(outlier['z_score'])
    
    # Group by item
    grouped = outliers_df.groupby('item_name').agg({
        'value': ['count', 'min', 'max', 'mean'],
        'z_score': 'max'
    }).reset_index()
    grouped.columns = ['item_name', 'count', 'min_value', 'max_value', 'mean_value', 'max_z_score']
    grouped = grouped.sort_values('count', ascending=False)
    
    grouped_items = []
    for _, row in grouped.iterrows():
        item_outliers = outliers_df[outliers_df['item_name'] == row['item_name']]
        grouped_items.append({
            "item_name": row['item_name'],
            "count": int(row['count']),
            "min_value": float(row['min_value']),
            "max_value": float(row['max_value']),
            "mean_value": float(row['mean_value']),
            "max_z_score": float(row['max_z_score']),
            "dates": [d.strftime('%Y-%m-%d') for d in item_outliers['date'].tolist()]
        })
    
    return {
        "summary": summary,
        "top_10_extreme": top_outliers,
        "grouped_by_item": grouped_items
    }


def generate_suggestions(issues):
    """Generate actionable suggestions based on issues"""
    suggestions = []
    
    for issue in issues:
        if issue['type'] == 'missing_values':
            suggestions.append({
                "title": "Clean Missing Values",
                "description": "Remove rows with missing values or fill them using forward-fill method",
                "actions": ["remove_missing", "fill_forward"]
            })
        elif issue['type'] == 'duplicates':
            suggestions.append({
                "title": "Remove Duplicates",
                "description": "Keep only the first occurrence of duplicate date-item combinations",
                "actions": ["remove_duplicates"]
            })
        elif issue['type'] == 'date_gaps':
            suggestions.append({
                "title": "Fill Date Gaps",
                "description": "Add missing dates with interpolated or forward-filled values",
                "actions": ["fill_date_gaps"]
            })
    
    return suggestions
