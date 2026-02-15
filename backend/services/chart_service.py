from db.database import get_connection
from typing import List, Optional

def get_chart_data(dataset_id: int, item_ids: List[int], start_date: Optional[str] = None, end_date: Optional[str] = None):
    """Fetch data points for selected items and date range"""
    conn = get_connection()
    cursor = conn.cursor()
    
    placeholders = ','.join('?' * len(item_ids))
    query = f"""
        SELECT i.id as item_id, i.name as item_name, dp.date, dp.value
        FROM data_points dp
        JOIN items i ON dp.item_id = i.id
        WHERE i.dataset_id = ? AND i.id IN ({placeholders})
    """
    params = [dataset_id] + item_ids
    
    if start_date:
        query += " AND dp.date >= ?"
        params.append(start_date)
    
    if end_date:
        query += " AND dp.date <= ?"
        params.append(end_date)
    
    query += " ORDER BY i.id, dp.date"
    
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    
    return [dict(row) for row in rows]

def get_aggregated_data(dataset_id: int, item_ids: List[int], agg_method: str, series_name: str, start_date: Optional[str] = None, end_date: Optional[str] = None):
    """Fetch and aggregate data points for multiple items"""
    conn = get_connection()
    cursor = conn.cursor()
    
    placeholders = ','.join('?' * len(item_ids))
    
    if agg_method == 'sum':
        agg_func = 'SUM(dp.value)'
    elif agg_method == 'avg':
        agg_func = 'AVG(dp.value)'
    else:
        agg_func = 'dp.value'
    
    query = f"""
        SELECT dp.date, {agg_func} as value
        FROM data_points dp
        JOIN items i ON dp.item_id = i.id
        WHERE i.dataset_id = ? AND i.id IN ({placeholders})
    """
    params = [dataset_id] + item_ids
    
    if start_date:
        query += " AND dp.date >= ?"
        params.append(start_date)
    
    if end_date:
        query += " AND dp.date <= ?"
        params.append(end_date)
    
    query += " GROUP BY dp.date ORDER BY dp.date"
    
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    
    return {
        'series_name': series_name,
        'data': [{'date': row['date'], 'value': row['value']} for row in rows]
    }

def get_date_range(dataset_id: int):
    """Get min and max dates for a dataset"""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT MIN(dp.date) as min_date, MAX(dp.date) as max_date
        FROM data_points dp
        JOIN items i ON dp.item_id = i.id
        WHERE i.dataset_id = ?
    """, (dataset_id,))
    
    result = cursor.fetchone()
    conn.close()
    return dict(result) if result else {"min_date": None, "max_date": None}
