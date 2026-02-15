import boto3
import json
import statistics
from config import BEDROCK_REGION, BEDROCK_MODEL_SUMMARY
from db.database import get_connection

bedrock = boto3.client('bedrock-runtime', region_name=BEDROCK_REGION)

def analyze_series_data(data_points):
    """Analyze data points for statistical insights"""
    if not data_points:
        return {}
    
    values = [p['value'] for p in data_points if p['value'] is not None]
    if not values:
        return {}
    
    first_value = values[0]
    last_value = values[-1]
    change = last_value - first_value
    pct_change = (change / first_value * 100) if first_value != 0 else 0
    
    return {
        'count': len(values),
        'min': min(values),
        'max': max(values),
        'avg': statistics.mean(values),
        'first': first_value,
        'last': last_value,
        'change': change,
        'pct_change': pct_change,
        'first_date': data_points[0]['date'],
        'last_date': data_points[-1]['date']
    }

def generate_executive_summary(dataset_id, series_groups, start_date, end_date, chart_config):
    """Generate executive summary using Bedrock Sonnet 3.5"""
    
    # Get dataset info
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM datasets WHERE id = ?", (dataset_id,))
    dataset = dict(cursor.fetchone())
    
    # Analyze each series
    series_analysis = []
    for group in series_groups:
        # Get data for this group
        placeholders = ','.join('?' * len(group['item_ids']))
        query = f"""
            SELECT dp.date, dp.value, i.name
            FROM data_points dp
            JOIN items i ON dp.item_id = i.id
            WHERE i.dataset_id = ? AND i.id IN ({placeholders})
        """
        params = [dataset_id] + group['item_ids']
        
        if start_date:
            query += " AND dp.date >= ?"
            params.append(start_date)
        if end_date:
            query += " AND dp.date <= ?"
            params.append(end_date)
        
        query += " ORDER BY dp.date"
        
        cursor.execute(query, params)
        rows = [dict(row) for row in cursor.fetchall()]
        
        if group['aggregation'] in ['sum', 'avg']:
            # Aggregate by date
            date_map = {}
            for row in rows:
                if row['date'] not in date_map:
                    date_map[row['date']] = []
                date_map[row['date']].append(row['value'])
            
            agg_data = []
            for date, values in sorted(date_map.items()):
                if group['aggregation'] == 'sum':
                    agg_data.append({'date': date, 'value': sum(values)})
                else:
                    agg_data.append({'date': date, 'value': statistics.mean(values)})
            
            stats = analyze_series_data(agg_data)
        else:
            # Individual series
            stats = analyze_series_data(rows)
        
        if stats:
            series_analysis.append({
                'name': group['name'],
                'aggregation': group['aggregation'],
                'item_count': len(group['item_ids']),
                'stats': stats
            })
    
    conn.close()
    
    # Build prompt for LLM
    prompt = f"""You are a financial data analyst. Generate a formal executive summary for this chart.

Dataset: {dataset['name']}
Date Range: {start_date} to {end_date}
Chart Type: {chart_config.get('type', 'line')}

Series Analysis:
"""
    
    for series in series_analysis:
        s = series['stats']
        prompt += f"""
- {series['name']} ({series['aggregation']} of {series['item_count']} items):
  First: {s['first']:.2f} ({s['first_date']})
  Last: {s['last']:.2f} ({s['last_date']})
  Change: {s['change']:.2f} ({s['pct_change']:.1f}%)
  Min: {s['min']:.2f}, Max: {s['max']:.2f}, Avg: {s['avg']:.2f}
"""
    
    prompt += """
Generate exactly 4 bullet points summarizing:
1. Overall trend and key movements
2. Notable changes or patterns
3. Comparison between series (if multiple)
4. Significant data points or insights

Use formal tone. Include specific numbers. Format as bullet points starting with "•".
"""
    
    # Call Bedrock
    response = bedrock.invoke_model(
        modelId=BEDROCK_MODEL_SUMMARY,
        body=json.dumps({
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 500,
            "messages": [{"role": "user", "content": prompt}]
        })
    )
    
    result = json.loads(response['body'].read())
    summary = result['content'][0]['text']
    
    return summary
