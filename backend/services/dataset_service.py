import pandas as pd
import re
from datetime import datetime
from pathlib import Path
from db.database import get_connection

def parse_date_column(col_name):
    """Convert YYYYMnn, YYYYQn, or YYYY to ISO date"""
    col_name = str(col_name).strip()
    
    # YYYYMnn format (e.g., 2000M01)
    match = re.match(r'(\d{4})M(\d{2})', col_name)
    if match:
        year, month = match.groups()
        return f"{year}-{month}-01"
    
    # YYYYQn format (e.g., 2000Q1)
    match = re.match(r'(\d{4})Q(\d)', col_name)
    if match:
        year, quarter = match.groups()
        month = (int(quarter) - 1) * 3 + 1
        return f"{year}-{month:02d}-01"
    
    # YYYY format
    match = re.match(r'(\d{4})$', col_name)
    if match:
        return f"{col_name}-01-01"
    
    return None

def extract_code(text):
    """Extract code in parentheses like (55)"""
    match = re.search(r'\((\d+)\)', text)
    return match.group(1) if match else None

def detect_hierarchy(item_text):
    """Calculate hierarchy level from leading spaces"""
    spaces = len(item_text) - len(item_text.lstrip())
    return spaces // 2

def ingest_file(file_path, dataset_name):
    """Ingest wide-format or long-format Excel/CSV into SQLite"""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Read file
    if file_path.endswith('.csv'):
        df = pd.read_csv(file_path)
    else:
        df = pd.read_excel(file_path)
    
    # Detect format: long vs wide vs multi-series
    # Long format: date, item/series, value columns
    # Wide format: Item column + date columns (2000M01, 2000Q1, etc.)
    # Multi-series format: date column + multiple numeric columns (each column is a series)
    
    date_col_candidates = ['date', 'observation_date', 'Date', 'DATE', 'time', 'period', 'Time', 'Period']
    value_col_candidates = ['value', 'Value', 'VALUE', 'data', 'Data', 'DATA']
    item_col_candidates = ['item', 'Item', 'ITEM', 'series', 'Series', 'name', 'Name', 'SERIES']
    
    date_col = next((c for c in df.columns if c in date_col_candidates), None)
    item_col = next((c for c in df.columns if c in item_col_candidates), None)
    value_col = next((c for c in df.columns if c in value_col_candidates), None)
    
    # Count numeric columns (excluding date column)
    numeric_cols = [col for col in df.columns if col != date_col and pd.api.types.is_numeric_dtype(df[col])]
    
    # Multi-series format: date + 2+ numeric columns, no explicit value/item columns
    if date_col and len(numeric_cols) >= 2 and not value_col and not item_col:
        return ingest_multi_series_format(file_path, dataset_name, df, date_col, numeric_cols)
    
    # Long format: date + value columns (with optional item column)
    if date_col and (value_col or len(numeric_cols) >= 1):
        if not value_col:
            value_col = numeric_cols[0]
        return ingest_long_format(file_path, dataset_name, df, date_col, value_col, item_col)
    
    # Wide format: Item column + date columns
    return ingest_wide_format(file_path, dataset_name, df)


def ingest_multi_series_format(file_path, dataset_name, df, date_col, numeric_cols):
    """Ingest multi-series format (date + multiple numeric columns)"""
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.utcnow().isoformat()
    
    # Create dataset record
    cursor.execute("""
        INSERT INTO datasets (name, original_filename, stored_file_path, created_at, row_count, column_count)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (dataset_name, Path(file_path).name, file_path, now, len(df), len(df.columns)))
    dataset_id = cursor.lastrowid
    
    # Create one item per numeric column
    item_map = {}
    for idx, col_name in enumerate(numeric_cols):
        cursor.execute("""
            INSERT INTO items (dataset_id, line, name, parent_id, level, code, is_measure)
            VALUES (?, ?, ?, ?, ?, ?, 1)
        """, (dataset_id, idx + 1, col_name, None, 0, None))
        item_map[col_name] = cursor.lastrowid
    
    # Insert data points for each series
    for idx, row in df.iterrows():
        try:
            date_val = pd.to_datetime(row[date_col]).strftime('%Y-%m-%d')
            for col_name in numeric_cols:
                value = row[col_name]
                if pd.notna(value):
                    cursor.execute("""
                        INSERT INTO data_points (item_id, date, value, created_at)
                        VALUES (?, ?, ?, ?)
                    """, (item_map[col_name], date_val, float(value), now))
        except (ValueError, TypeError) as e:
            continue
    
    conn.commit()
    conn.close()
    return dataset_id


def ingest_long_format(file_path, dataset_name, df, date_col, value_col, item_col):
    """Ingest long-format data (date, item, value)"""
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.utcnow().isoformat()
    
    # Create dataset record
    cursor.execute("""
        INSERT INTO datasets (name, original_filename, stored_file_path, created_at, row_count, column_count)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (dataset_name, Path(file_path).name, file_path, now, len(df), len(df.columns)))
    dataset_id = cursor.lastrowid
    
    # If no item column, use dataset name as single item
    if not item_col:
        cursor.execute("""
            INSERT INTO items (dataset_id, line, name, parent_id, level, code, is_measure)
            VALUES (?, ?, ?, ?, ?, ?, 1)
        """, (dataset_id, 1, dataset_name, None, 0, None))
        item_id = cursor.lastrowid
        
        # Insert all data points for this single item
        for idx, row in df.iterrows():
            try:
                date_val = pd.to_datetime(row[date_col]).strftime('%Y-%m-%d')
                value = float(row[value_col])
                if pd.notna(value):
                    cursor.execute("""
                        INSERT INTO data_points (item_id, date, value, created_at)
                        VALUES (?, ?, ?, ?)
                    """, (item_id, date_val, value, now))
            except (ValueError, TypeError) as e:
                continue
    else:
        # Multiple items - create item for each unique item name
        item_map = {}
        for item_name in df[item_col].unique():
            if pd.notna(item_name):
                cursor.execute("""
                    INSERT INTO items (dataset_id, line, name, parent_id, level, code, is_measure)
                    VALUES (?, ?, ?, ?, ?, ?, 1)
                """, (dataset_id, len(item_map) + 1, str(item_name), None, 0, None))
                item_map[item_name] = cursor.lastrowid
        
        # Insert data points
        for idx, row in df.iterrows():
            try:
                item_name = row[item_col]
                if item_name in item_map:
                    date_val = pd.to_datetime(row[date_col]).strftime('%Y-%m-%d')
                    value = float(row[value_col])
                    if pd.notna(value):
                        cursor.execute("""
                            INSERT INTO data_points (item_id, date, value, created_at)
                            VALUES (?, ?, ?, ?)
                        """, (item_map[item_name], date_val, value, now))
            except (ValueError, TypeError) as e:
                continue
    
    conn.commit()
    conn.close()
    return dataset_id


def ingest_wide_format(file_path, dataset_name, df):
    """Ingest wide-format Excel/CSV into SQLite"""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Identify fixed columns vs time columns
    fixed_cols = []
    time_cols = []
    
    for col in df.columns:
        if parse_date_column(col):
            time_cols.append(col)
        else:
            fixed_cols.append(col)
    
    # Create dataset record
    now = datetime.utcnow().isoformat()
    cursor.execute("""
        INSERT INTO datasets (name, original_filename, stored_file_path, created_at, row_count, column_count)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (dataset_name, Path(file_path).name, file_path, now, len(df), len(df.columns)))
    dataset_id = cursor.lastrowid
    
    # Build hierarchy and insert items
    item_map = {}  # row_idx -> item_id
    parent_stack = []  # [(level, item_id), ...]
    
    for idx, row in df.iterrows():
        line_num = int(row.get('Line', idx + 1)) if 'Line' in df.columns else idx + 1
        item_text = str(row.get('Item', row.iloc[1]))
        
        level = detect_hierarchy(item_text)
        name = item_text.strip()
        code = extract_code(name)
        
        # Determine parent
        while parent_stack and parent_stack[-1][0] >= level:
            parent_stack.pop()
        
        parent_id = parent_stack[-1][1] if parent_stack else None
        
        cursor.execute("""
            INSERT INTO items (dataset_id, line, name, parent_id, level, code, is_measure)
            VALUES (?, ?, ?, ?, ?, ?, 1)
        """, (dataset_id, line_num, name, parent_id, level, code))
        item_id = cursor.lastrowid
        
        item_map[idx] = item_id
        parent_stack.append((level, item_id))
    
    # Melt data to long format and insert data_points
    for idx, row in df.iterrows():
        item_id = item_map[idx]
        
        for time_col in time_cols:
            value = row[time_col]
            if pd.notna(value) and str(value).strip() not in ['', '.....', 'nan']:
                try:
                    value = float(value)
                    date_iso = parse_date_column(time_col)
                    cursor.execute("""
                        INSERT INTO data_points (item_id, date, value, created_at)
                        VALUES (?, ?, ?, ?)
                    """, (item_id, date_iso, value, now))
                except (ValueError, TypeError):
                    pass
    
    conn.commit()
    conn.close()
    
    return dataset_id
