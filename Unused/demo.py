import sys
sys.path.insert(0, 'backend')

from db.database import get_connection
from services.chart_service import get_chart_data, get_date_range
import json

print("=" * 60)
print("CHART AI ASSISTANT - PHASE 2 DEMO")
print("=" * 60)

conn = get_connection()
cursor = conn.cursor()

# Show dataset info
cursor.execute("SELECT * FROM datasets")
dataset = dict(cursor.fetchone())
print(f"\n[DATASET]")
print(f"  Name: {dataset['name']}")
print(f"  File: {dataset['original_filename']}")
print(f"  Rows: {dataset['row_count']}")
print(f"  Columns: {dataset['column_count']}")
print(f"  Created: {dataset['created_at']}")

# Show hierarchy sample
print(f"\n[HIERARCHY SAMPLE]")
cursor.execute("SELECT name, level, code FROM items WHERE dataset_id = ? ORDER BY line LIMIT 15", (dataset['id'],))
for row in cursor.fetchall():
    indent = "  " * row['level']
    code = f" ({row['code']})" if row['code'] else ""
    print(f"  {indent}{row['name']}{code}")

# Show date range
date_range = get_date_range(dataset['id'])
print(f"\n[DATE RANGE]")
print(f"  From: {date_range['min_date']}")
print(f"  To: {date_range['max_date']}")

# Query sample data for chart
cursor.execute("SELECT id, name FROM items WHERE dataset_id = ? AND level <= 1 LIMIT 3", (dataset['id'],))
items = cursor.fetchall()
item_ids = [item['id'] for item in items]

print(f"\n[CHART DATA QUERY]")
print(f"  Selected items:")
for item in items:
    print(f"    - {item['name']}")

data = get_chart_data(dataset['id'], item_ids, start_date="2024-01-01", end_date="2024-12-01")

print(f"  Date range: 2024-01-01 to 2024-12-01")
print(f"  Data points returned: {len(data)}")

# Group by item for ECharts format
print(f"\n[ECHARTS FORMAT PREVIEW]")
series_data = {}
for point in data:
    if point['item_name'] not in series_data:
        series_data[point['item_name']] = []
    series_data[point['item_name']].append([point['date'], point['value']])

for name, points in list(series_data.items())[:2]:
    print(f"  {name}:")
    print(f"    Sample: {points[:3]}")

# Show saved charts
cursor.execute("SELECT COUNT(*) as count FROM saved_charts")
chart_count = cursor.fetchone()['count']
print(f"\n[SAVED CHARTS]")
print(f"  Total: {chart_count}")

conn.close()

print("\n" + "=" * 60)
print("PHASE 2 COMPLETE - All backend APIs ready!")
print("=" * 60)
print("\nStart server: start_backend.bat")
print("API docs: http://localhost:8000/docs")
print("\nReady for Phase 3: React Frontend")
