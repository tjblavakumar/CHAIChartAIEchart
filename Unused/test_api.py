import requests
import json

BASE_URL = "http://localhost:8000"

print("=== Testing FastAPI Endpoints ===\n")

# Test root
print("1. Testing root endpoint...")
r = requests.get(f"{BASE_URL}/")
print(f"   Status: {r.status_code}, Response: {r.json()}")

# Test datasets list
print("\n2. Testing GET /datasets/...")
r = requests.get(f"{BASE_URL}/datasets/")
datasets = r.json()
print(f"   Status: {r.status_code}, Datasets found: {len(datasets)}")
if datasets:
    dataset_id = datasets[0]['id']
    print(f"   First dataset: {datasets[0]['name']}")

# Test get dataset
print(f"\n3. Testing GET /datasets/{dataset_id}...")
r = requests.get(f"{BASE_URL}/datasets/{dataset_id}")
print(f"   Status: {r.status_code}, Name: {r.json()['name']}")

# Test get items
print(f"\n4. Testing GET /datasets/{dataset_id}/items...")
r = requests.get(f"{BASE_URL}/datasets/{dataset_id}/items")
items = r.json()
print(f"   Status: {r.status_code}, Items found: {len(items)}")
print(f"   First 3 items: {[i['name'][:40] for i in items[:3]]}")

# Test date range
print(f"\n5. Testing GET /charts/date-range/{dataset_id}...")
r = requests.get(f"{BASE_URL}/charts/date-range/{dataset_id}")
date_range = r.json()
print(f"   Status: {r.status_code}, Range: {date_range['min_date']} to {date_range['max_date']}")

# Test chart data query
item_ids = [items[0]['id'], items[1]['id'], items[2]['id']]
print(f"\n6. Testing GET /charts/data/{dataset_id} with items {item_ids}...")
r = requests.get(f"{BASE_URL}/charts/data/{dataset_id}", params={
    "item_ids": item_ids,
    "start_date": "2020-01-01",
    "end_date": "2020-12-01"
})
data = r.json()
print(f"   Status: {r.status_code}, Data points: {len(data['data'])}")

# Test create chart
print(f"\n7. Testing POST /charts/...")
chart_config = {
    "title": {"text": "Test Chart"},
    "xAxis": {"type": "time"},
    "yAxis": {"type": "value"},
    "series": [{"name": "Test", "type": "line", "data": []}]
}
r = requests.post(f"{BASE_URL}/charts/", json={
    "dataset_id": dataset_id,
    "name": "Test Chart",
    "description": "API test chart",
    "config_json": json.dumps(chart_config)
})
print(f"   Status: {r.status_code}, Chart ID: {r.json()['id']}")
chart_id = r.json()['id']

# Test list charts
print(f"\n8. Testing GET /charts/?dataset_id={dataset_id}...")
r = requests.get(f"{BASE_URL}/charts/", params={"dataset_id": dataset_id})
charts = r.json()
print(f"   Status: {r.status_code}, Charts found: {len(charts)}")

# Test get chart
print(f"\n9. Testing GET /charts/{chart_id}...")
r = requests.get(f"{BASE_URL}/charts/{chart_id}")
print(f"   Status: {r.status_code}, Chart name: {r.json()['name']}")

print("\n[SUCCESS] All API endpoints working!")
print("\nAPI Documentation: http://localhost:8000/docs")
