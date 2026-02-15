import sqlite3
from pathlib import Path
from config import DB_PATH

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS datasets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            original_filename TEXT NOT NULL,
            stored_file_path TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT,
            row_count INTEGER,
            column_count INTEGER
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            dataset_id INTEGER NOT NULL,
            line INTEGER,
            name TEXT NOT NULL,
            parent_id INTEGER,
            level INTEGER DEFAULT 0,
            code TEXT,
            is_measure BOOLEAN DEFAULT 1,
            description TEXT,
            FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE,
            FOREIGN KEY (parent_id) REFERENCES items(id) ON DELETE SET NULL
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS data_points (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            item_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            value REAL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
        )
    """)
    
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_data_points_item_date ON data_points(item_id, date)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_data_points_date ON data_points(date)")
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS saved_charts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            dataset_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            config_json TEXT NOT NULL,
            executive_summary TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT,
            thumbnail_path TEXT,
            FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chart_preferences (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT DEFAULT 'default',
            color_palette TEXT DEFAULT 'frbsf',
            legend_position TEXT DEFAULT 'bottom',
            legend_font_size INTEGER DEFAULT 12,
            title_font_size INTEGER DEFAULT 18,
            axis_font_size INTEGER DEFAULT 12,
            line_width INTEGER DEFAULT 2,
            background_color TEXT DEFAULT '#ffffff',
            show_grid BOOLEAN DEFAULT 1,
            created_at TEXT NOT NULL,
            updated_at TEXT
        )
    """)
    
    conn.commit()
    conn.close()
