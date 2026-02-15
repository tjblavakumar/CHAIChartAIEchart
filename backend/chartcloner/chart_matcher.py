"""
Chart Matcher
Matches downloaded data with image analysis to create chart configuration
"""

from services.dataset_service import ingest_file
from db.database import get_connection


def match_and_create_chart(csv_path, series_title, image_analysis, dataset_name):
    """
    Match data with image analysis and create chart config
    
    Args:
        csv_path: Path to downloaded CSV
        series_title: Title from FRED
        image_analysis: Analysis from image_analyzer
        dataset_name: Name for the dataset
    
    Returns:
        dict with dataset_id, chart_config
    """
    try:
        # Ingest CSV data
        dataset_id = ingest_file(csv_path, dataset_name)
        
        # Get items from dataset
        conn = get_connection()
        items = conn.execute("""
            SELECT id, name FROM items WHERE dataset_id = ? ORDER BY line
        """, (dataset_id,)).fetchall()
        
        if not items:
            return {
                "success": False,
                "error": "No data found in CSV file"
            }
        
        # Extract chart configuration from image analysis
        chart_analysis = image_analysis.get("chart_analysis", {})
        colors = image_analysis.get("colors", ["#1f77b4"])
        
        chart_type = chart_analysis.get("chart_type", "line").lower()
        # Map chart types
        if chart_type in ["line chart", "line graph", "time series"]:
            chart_type = "line"
        elif chart_type in ["bar chart", "bar graph", "column chart"]:
            chart_type = "bar"
        elif chart_type in ["area chart", "area graph"]:
            chart_type = "area"
        
        # Build chart config
        chart_config = {
            "dataset_id": dataset_id,
            "chart_type": chart_type,
            "title": chart_analysis.get("title") or series_title,
            "x_axis_label": chart_analysis.get("x_axis_label", "Date"),
            "y_axis_label": chart_analysis.get("y_axis_label", "Value"),
            "selected_items": [item["id"] for item in items[:chart_analysis.get("series_count", len(items))]],
            "colors": colors,  # Return all extracted colors
            "show_grid": chart_analysis.get("has_grid", True),
            "show_legend": chart_analysis.get("has_legend", len(items) > 1),
            "annotations": chart_analysis.get("annotations", [])
        }
        
        return {
            "success": True,
            "dataset_id": dataset_id,
            "chart_config": chart_config,
            "items": [{"id": item["id"], "name": item["name"]} for item in items]
        }
    
    except Exception as e:
        return {
            "success": False,
            "error": f"Failed to create chart configuration: {str(e)}"
        }
