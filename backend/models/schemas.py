from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class DatasetCreate(BaseModel):
    name: str

class DatasetResponse(BaseModel):
    id: int
    name: str
    original_filename: str
    created_at: str
    row_count: Optional[int]
    column_count: Optional[int]

class ItemResponse(BaseModel):
    id: int
    dataset_id: int
    line: Optional[int]
    name: str
    parent_id: Optional[int]
    level: int
    code: Optional[str]

class DataPointResponse(BaseModel):
    item_id: int
    date: str
    value: Optional[float]

class ChartCreate(BaseModel):
    dataset_id: int
    name: str
    description: Optional[str]
    config_json: str
    executive_summary: Optional[str] = None

class ChartResponse(BaseModel):
    id: int
    dataset_id: int
    name: str
    description: Optional[str]
    config_json: str
    executive_summary: Optional[str]
    created_at: str

class LLMRequest(BaseModel):
    dataset_id: int
    query: str

class ChartPreferences(BaseModel):
    color_palette: str = 'frbsf'
    legend_position: str = 'bottom'
    legend_font_size: int = 12
    title_font_size: int = 18
    axis_font_size: int = 12
    line_width: int = 2
    background_color: str = '#ffffff'
    show_grid: bool = True
