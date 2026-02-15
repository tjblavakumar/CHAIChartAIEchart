"""
Data Cleaning Service
Applies transformations to datasets with preview and backup capabilities
"""

import pandas as pd
from db.database import get_connection
from datetime import datetime
import json


def preview_transformation(dataset_id: int, action: str, params: dict = None):
    """Preview transformation without applying it"""
    conn = get_connection()
    
    # Get current data
    data_points = conn.execute("""
        SELECT dp.id, dp.date, i.name as item_name, dp.value, i.id as item_id
        FROM data_points dp
        JOIN items i ON dp.item_id = i.id
        WHERE i.dataset_id = ?
        ORDER BY dp.date, i.name
    """, (dataset_id,)).fetchall()
    
    if not data_points:
        return {"error": "No data found"}
    
    df = pd.DataFrame(data_points, columns=['id', 'date', 'item_name', 'value', 'item_id'])
    original_count = len(df)
    
    # Apply transformation to preview
    if action == 'remove_missing':
        df_transformed = df.dropna(subset=['value'])
        removed_count = original_count - len(df_transformed)
        return {
            "action": action,
            "original_count": original_count,
            "new_count": len(df_transformed),
            "affected_rows": removed_count,
            "preview": df_transformed.head(10).to_dict('records'),
            "message": f"Will remove {removed_count} rows with missing values"
        }
    
    elif action == 'fill_forward':
        df_transformed = df.copy()
        df_transformed['value'] = df_transformed.groupby('item_id')['value'].fillna(method='ffill')
        filled_count = df['value'].isna().sum() - df_transformed['value'].isna().sum()
        return {
            "action": action,
            "original_count": original_count,
            "new_count": len(df_transformed),
            "affected_rows": int(filled_count),
            "preview": df_transformed.head(10).to_dict('records'),
            "message": f"Will fill {filled_count} missing values using forward fill"
        }
    
    elif action == 'remove_duplicates':
        df_transformed = df.drop_duplicates(subset=['date', 'item_id'], keep='first')
        removed_count = original_count - len(df_transformed)
        return {
            "action": action,
            "original_count": original_count,
            "new_count": len(df_transformed),
            "affected_rows": removed_count,
            "preview": df_transformed.head(10).to_dict('records'),
            "message": f"Will remove {removed_count} duplicate rows"
        }
    
    elif action == 'filter_date_range':
        start_date = params.get('start_date')
        end_date = params.get('end_date')
        df['date'] = pd.to_datetime(df['date'])
        df_transformed = df[(df['date'] >= start_date) & (df['date'] <= end_date)]
        removed_count = original_count - len(df_transformed)
        return {
            "action": action,
            "original_count": original_count,
            "new_count": len(df_transformed),
            "affected_rows": removed_count,
            "preview": df_transformed.head(10).to_dict('records'),
            "message": f"Will keep {len(df_transformed)} rows between {start_date} and {end_date}"
        }
    
    else:
        return {"error": f"Unknown action: {action}"}


def apply_transformation(dataset_id: int, action: str, params: dict = None):
    """Apply transformation with backup"""
    conn = get_connection()
    
    # Create backup first
    backup_id = create_backup(dataset_id)
    
    try:
        # Get current data
        data_points = conn.execute("""
            SELECT dp.id, dp.date, i.name as item_name, dp.value, i.id as item_id
            FROM data_points dp
            JOIN items i ON dp.item_id = i.id
            WHERE i.dataset_id = ?
        """, (dataset_id,)).fetchall()
        
        df = pd.DataFrame(data_points, columns=['id', 'date', 'item_name', 'value', 'item_id'])
        original_count = len(df)
        
        # Apply transformation
        if action == 'remove_missing':
            df_transformed = df.dropna(subset=['value'])
            ids_to_delete = df[df['value'].isna()]['id'].tolist()
            
            # Delete rows with missing values
            for dp_id in ids_to_delete:
                conn.execute("DELETE FROM data_points WHERE id = ?", (dp_id,))
            
            affected = len(ids_to_delete)
            message = f"Removed {affected} rows with missing values"
        
        elif action == 'fill_forward':
            df_transformed = df.copy()
            df_transformed['value'] = df_transformed.groupby('item_id')['value'].fillna(method='ffill')
            
            # Update filled values
            affected = 0
            for idx, row in df_transformed.iterrows():
                if pd.isna(df.loc[idx, 'value']) and pd.notna(row['value']):
                    conn.execute(
                        "UPDATE data_points SET value = ? WHERE id = ?",
                        (float(row['value']), int(row['id']))
                    )
                    affected += 1
            
            message = f"Filled {affected} missing values using forward fill"
        
        elif action == 'remove_duplicates':
            df_transformed = df.drop_duplicates(subset=['date', 'item_id'], keep='first')
            ids_to_keep = df_transformed['id'].tolist()
            ids_to_delete = [id for id in df['id'].tolist() if id not in ids_to_keep]
            
            # Delete duplicate rows
            for dp_id in ids_to_delete:
                conn.execute("DELETE FROM data_points WHERE id = ?", (dp_id,))
            
            affected = len(ids_to_delete)
            message = f"Removed {affected} duplicate rows"
        
        else:
            raise ValueError(f"Unknown action: {action}")
        
        conn.commit()
        
        # Log transformation
        log_transformation(dataset_id, action, backup_id, affected, message)
        
        return {
            "success": True,
            "message": message,
            "backup_id": backup_id,
            "affected_rows": affected,
            "original_count": original_count,
            "new_count": original_count - affected if action in ['remove_missing', 'remove_duplicates'] else original_count
        }
    
    except Exception as e:
        conn.rollback()
        return {"success": False, "error": str(e)}


def create_backup(dataset_id: int):
    """Create backup of data_points before transformation"""
    conn = get_connection()
    
    # Create backup table if not exists
    conn.execute("""
        CREATE TABLE IF NOT EXISTS data_backups (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            dataset_id INTEGER,
            backup_data TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Get all data points
    data_points = conn.execute("""
        SELECT dp.* FROM data_points dp
        JOIN items i ON dp.item_id = i.id
        WHERE i.dataset_id = ?
    """, (dataset_id,)).fetchall()
    
    # Store as JSON
    backup_data = json.dumps([dict(row) for row in data_points])
    
    cursor = conn.execute(
        "INSERT INTO data_backups (dataset_id, backup_data) VALUES (?, ?)",
        (dataset_id, backup_data)
    )
    conn.commit()
    
    return cursor.lastrowid


def log_transformation(dataset_id: int, action: str, backup_id: int, affected_rows: int, message: str):
    """Log transformation for history"""
    conn = get_connection()
    
    # Create log table if not exists
    conn.execute("""
        CREATE TABLE IF NOT EXISTS transformation_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            dataset_id INTEGER,
            action TEXT,
            backup_id INTEGER,
            affected_rows INTEGER,
            message TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    conn.execute("""
        INSERT INTO transformation_log (dataset_id, action, backup_id, affected_rows, message)
        VALUES (?, ?, ?, ?, ?)
    """, (dataset_id, action, backup_id, affected_rows, message))
    
    conn.commit()


def get_transformation_history(dataset_id: int):
    """Get transformation history for a dataset"""
    conn = get_connection()
    
    try:
        history = conn.execute("""
            SELECT * FROM transformation_log
            WHERE dataset_id = ?
            ORDER BY created_at DESC
            LIMIT 10
        """, (dataset_id,)).fetchall()
        
        return [dict(row) for row in history]
    except:
        return []
