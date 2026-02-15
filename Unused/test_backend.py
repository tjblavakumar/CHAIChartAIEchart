import sys
sys.path.insert(0, 'backend')

from db.database import init_db, get_connection
from services.dataset_service import ingest_file

# Initialize database
print("Initializing database...")
init_db()
print("[OK] Database initialized")

# Test ingestion
print("\nIngesting sample file...")
dataset_id = ingest_file('curated_Section2All_xls.xlsx', 'PCE Data')
print(f"[OK] Dataset created with ID: {dataset_id}")

# Verify data
conn = get_connection()
cursor = conn.cursor()

cursor.execute("SELECT COUNT(*) as count FROM items WHERE dataset_id = ?", (dataset_id,))
item_count = cursor.fetchone()['count']
print(f"[OK] Items created: {item_count}")

cursor.execute("SELECT COUNT(*) as count FROM data_points WHERE item_id IN (SELECT id FROM items WHERE dataset_id = ?)", (dataset_id,))
point_count = cursor.fetchone()['count']
print(f"[OK] Data points created: {point_count}")

cursor.execute("SELECT name, level FROM items WHERE dataset_id = ? LIMIT 10", (dataset_id,))
print("\n[OK] Sample items:")
for row in cursor.fetchall():
    indent = "  " * row['level']
    print(f"  {indent}{row['name']}")

conn.close()
print("\n[SUCCESS] Backend Phase 1 complete!")
