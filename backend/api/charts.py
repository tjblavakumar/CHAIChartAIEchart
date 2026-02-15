from fastapi import APIRouter, HTTPException, Query
from models.schemas import ChartCreate, ChartResponse
from db.database import get_connection
from services.chart_service import get_chart_data, get_date_range, get_aggregated_data
from services.summary_service import generate_executive_summary
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel

router = APIRouter(prefix="/charts", tags=["charts"])

class SeriesGroup(BaseModel):
    name: str
    item_ids: List[int]
    aggregation: str  # 'none', 'sum', 'avg'

class ChartDataRequest(BaseModel):
    dataset_id: int
    series_groups: List[SeriesGroup]
    start_date: Optional[str] = None
    end_date: Optional[str] = None

@router.post("/", response_model=ChartResponse)
async def create_chart(chart: ChartCreate):
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.utcnow().isoformat()
    
    cursor.execute("""
        INSERT INTO saved_charts (dataset_id, name, description, config_json, executive_summary, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (chart.dataset_id, chart.name, chart.description, chart.config_json, chart.executive_summary, now))
    
    chart_id = cursor.lastrowid
    conn.commit()
    
    cursor.execute("SELECT * FROM saved_charts WHERE id = ?", (chart_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row)

@router.get("/", response_model=list[ChartResponse])
async def list_charts(dataset_id: int = None):
    conn = get_connection()
    cursor = conn.cursor()
    
    if dataset_id:
        cursor.execute("SELECT * FROM saved_charts WHERE dataset_id = ? ORDER BY created_at DESC", (dataset_id,))
    else:
        cursor.execute("SELECT * FROM saved_charts ORDER BY created_at DESC")
    
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@router.get("/{chart_id}", response_model=ChartResponse)
async def get_chart(chart_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM saved_charts WHERE id = ?", (chart_id,))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="Chart not found")
    return dict(row)

@router.put("/{chart_id}", response_model=ChartResponse)
async def update_chart(chart_id: int, chart: ChartCreate):
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.utcnow().isoformat()
    
    cursor.execute("""
        UPDATE saved_charts 
        SET name = ?, description = ?, config_json = ?, executive_summary = ?, updated_at = ?
        WHERE id = ?
    """, (chart.name, chart.description, chart.config_json, chart.executive_summary, now, chart_id))
    
    conn.commit()
    cursor.execute("SELECT * FROM saved_charts WHERE id = ?", (chart_id,))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="Chart not found")
    return dict(row)

@router.delete("/{chart_id}")
async def delete_chart(chart_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM saved_charts WHERE id = ?", (chart_id,))
    conn.commit()
    conn.close()
    return {"message": "Chart deleted"}

class SummaryRequest(BaseModel):
    dataset_id: int
    series_groups: List[SeriesGroup]
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    chart_config: dict

@router.post("/generate-summary")
async def generate_summary(request: SummaryRequest):
    """Generate executive summary using LLM"""
    try:
        summary = generate_executive_summary(
            request.dataset_id,
            [g.dict() for g in request.series_groups],
            request.start_date,
            request.end_date,
            request.chart_config
        )
        return {"summary": summary}
    except Exception as e:
        import traceback
        print(f"Error generating summary: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/data-grouped")
async def get_grouped_chart_data(request: ChartDataRequest):
    """Get chart data with multiple series groups and aggregations"""
    result = []
    
    for group in request.series_groups:
        if group.aggregation == 'none':
            # No aggregation - return individual series
            data = get_chart_data(request.dataset_id, group.item_ids, request.start_date, request.end_date)
            # Group by item
            series_map = {}
            for point in data:
                if point['item_name'] not in series_map:
                    series_map[point['item_name']] = []
                series_map[point['item_name']].append([point['date'], point['value']])
            
            for name, points in series_map.items():
                result.append({
                    'name': name,
                    'data': points,
                    'aggregation': 'none'
                })
        else:
            # Aggregation - return single aggregated series
            agg_data = get_aggregated_data(
                request.dataset_id, 
                group.item_ids, 
                group.aggregation, 
                group.name,
                request.start_date, 
                request.end_date
            )
            result.append({
                'name': agg_data['series_name'],
                'data': [[p['date'], p['value']] for p in agg_data['data']],
                'aggregation': group.aggregation
            })
    
    return {'series': result}

@router.get("/data/{dataset_id}")
async def get_data_for_chart(
    dataset_id: int,
    item_ids: str = Query(...),
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """Get data points for chart rendering"""
    # Parse comma-separated item_ids
    item_id_list = [int(x) for x in item_ids.split(',')]
    data = get_chart_data(dataset_id, item_id_list, start_date, end_date)
    return {"data": data}

@router.get("/date-range/{dataset_id}")
async def get_dataset_date_range(dataset_id: int):
    """Get min/max dates for a dataset"""
    return get_date_range(dataset_id)

@router.get("/preferences")
async def get_preferences():
    """Get chart preferences"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM chart_preferences WHERE user_id = 'default' ORDER BY created_at DESC LIMIT 1")
        row = cursor.fetchone()
        conn.close()
        
        if row:
            return dict(row)
        else:
            # Return defaults if no preferences saved
            return {
                'color_palette': 'frbsf',
                'legend_position': 'bottom',
                'legend_font_size': 12,
                'title_font_size': 18,
                'axis_font_size': 12,
                'line_width': 2,
                'background_color': '#ffffff',
                'show_grid': True
            }
    except Exception as e:
        print(f"Error loading preferences: {e}")
        # Return defaults on error
        return {
            'color_palette': 'frbsf',
            'legend_position': 'bottom',
            'legend_font_size': 12,
            'title_font_size': 18,
            'axis_font_size': 12,
            'line_width': 2,
            'background_color': '#ffffff',
            'show_grid': True
        }

@router.post("/preferences")
async def save_preferences(prefs: dict):
    """Save chart preferences"""
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.utcnow().isoformat()
    
    cursor.execute("""
        INSERT INTO chart_preferences 
        (user_id, color_palette, legend_position, legend_font_size, title_font_size, 
         axis_font_size, line_width, background_color, show_grid, created_at)
        VALUES ('default', ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        prefs.get('color_palette', 'frbsf'),
        prefs.get('legend_position', 'bottom'),
        prefs.get('legend_font_size', 12),
        prefs.get('title_font_size', 18),
        prefs.get('axis_font_size', 12),
        prefs.get('line_width', 2),
        prefs.get('background_color', '#ffffff'),
        prefs.get('show_grid', True),
        now
    ))
    
    conn.commit()
    conn.close()
    return {"message": "Preferences saved"}
