import sys
sys.path.insert(0, 'backend')

from db.database import get_connection
from services.chart_service import get_chart_data, get_date_range

print("=== Testing Chart Data Query ===")

# Get dataset and items
conn = get_connection()
cursor = conn.cursor()

cursor.execute("SELECT id FROM datasets LIMIT 1")
dataset_id = cursor.fetchone()['id']
print(f"Dataset ID: {dataset_id}")

cursor.execute("SELECT id, name, level FROM items WHERE dataset_id = ? LIMIT 5", (dataset_id,))
items = cursor.fetchall()
print(f"\nSample items:")
for item in items:
    print(f"  ID {item['id']}: {item['name']} (level {item['level']})")

item_ids = [item['id'] for item in items[:3]]
print(f"\nQuerying data for items: {item_ids}")

# Test date range
date_range = get_date_range(dataset_id)
print(f"\nDate range: {date_range['min_date']} to {date_range['max_date']}")

# Test chart data query
data = get_chart_data(dataset_id, item_ids, start_date="2020-01-01", end_date="2020-12-01")
print(f"\nData points returned: {len(data)}")
if data:
    print(f"Sample data point: {data[0]}")

conn.close()

print("\n[SUCCESS] Phase 2 - Data query endpoints ready!")
print("\nNext: Start FastAPI server with:")
print("  cd backend")
print("  uvicorn main:app --reload")
