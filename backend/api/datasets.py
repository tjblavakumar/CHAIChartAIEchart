from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from models.schemas import DatasetResponse, ItemResponse
from services.dataset_service import ingest_file
from db.database import get_connection
from config import STORAGE_DIR
import shutil
from pathlib import Path

router = APIRouter(prefix="/datasets", tags=["datasets"])

@router.post("/upload", response_model=DatasetResponse)
async def upload_dataset(file: UploadFile = File(...), name: str = Form(...)):
    file_path = STORAGE_DIR / file.filename
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    try:
        dataset_id = ingest_file(str(file_path), name)
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM datasets WHERE id = ?", (dataset_id,))
        row = cursor.fetchone()
        conn.close()
        return dict(row)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/", response_model=list[DatasetResponse])
async def list_datasets():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT 
            d.*,
            COUNT(DISTINCT i.id) as item_count,
            COUNT(dp.id) as data_points_count
        FROM datasets d
        LEFT JOIN items i ON d.id = i.dataset_id
        LEFT JOIN data_points dp ON i.id = dp.item_id
        GROUP BY d.id
        ORDER BY d.created_at DESC
    """)
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@router.get("/{dataset_id}", response_model=DatasetResponse)
async def get_dataset(dataset_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM datasets WHERE id = ?", (dataset_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return dict(row)

@router.get("/{dataset_id}/items", response_model=list[ItemResponse])
async def get_items(dataset_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM items WHERE dataset_id = ? ORDER BY line", (dataset_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@router.delete("/{dataset_id}")
async def delete_dataset(dataset_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM datasets WHERE id = ?", (dataset_id,))
    conn.commit()
    conn.close()
    return {"message": "Dataset deleted"}

@router.get("/{dataset_id}/data-points")
async def get_data_points(dataset_id: int, item_id: int = None, limit: int = 1000):
    """Get data points with optional item filter"""
    conn = get_connection()
    cursor = conn.cursor()
    
    if item_id:
        cursor.execute("""
            SELECT dp.* FROM data_points dp
            JOIN items i ON dp.item_id = i.id
            WHERE i.dataset_id = ? AND dp.item_id = ?
            ORDER BY dp.date
            LIMIT ?
        """, (dataset_id, item_id, limit))
    else:
        cursor.execute("""
            SELECT dp.* FROM data_points dp
            JOIN items i ON dp.item_id = i.id
            WHERE i.dataset_id = ?
            ORDER BY dp.item_id, dp.date
            LIMIT ?
        """, (dataset_id, limit))
    
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@router.put("/{dataset_id}/data-points/{point_id}")
async def update_data_point(dataset_id: int, point_id: int, value: float):
    """Update a single data point value"""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE data_points SET value = ? WHERE id = ?", (value, point_id))
    conn.commit()
    conn.close()
    return {"message": "Data point updated"}
