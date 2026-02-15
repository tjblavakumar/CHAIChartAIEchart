"""
Chart Cloner Service
Orchestrates the entire chart cloning process
"""

from pathlib import Path
from datetime import datetime
from .fred_scraper import scrape_fred
from .image_analyzer import analyze_image
from .chart_matcher import match_and_create_chart


def clone_chart(fred_url, image_path, dataset_name=None, selected_series_id=None):
    """
    Main orchestrator: Clone chart from FRED URL and reference image
    
    Args:
        fred_url: FRED series or graph URL
        image_path: Path to reference chart image
        dataset_name: Optional name for dataset (auto-generated if not provided)
        selected_series_id: For graph URLs, the selected series ID
    
    Returns:
        dict with status, dataset_id, chart_config, and progress info
    """
    result = {
        "success": False,
        "steps": {},
        "dataset_id": None,
        "chart_config": None,
        "error": None
    }
    
    try:
        # Step 1: Scrape FRED and download CSV
        result["steps"]["scraping"] = {"status": "in_progress"}
        scrape_result = scrape_fred(fred_url, selected_series_id=selected_series_id)
        
        if not scrape_result["success"]:
            result["steps"]["scraping"] = {"status": "failed", "error": scrape_result["error"]}
            result["error"] = f"FRED scraping failed: {scrape_result['error']}"
            return result
        
        # If graph URL without selection, return error
        if scrape_result.get("type") == "graph":
            result["error"] = "Graph URL requires series selection"
            return result
        
        result["steps"]["scraping"] = {
            "status": "completed",
            "series_id": scrape_result["series_id"],
            "title": scrape_result["title"],
            "csv_path": scrape_result["csv_path"]
        }
        
        # Step 2: Analyze image
        result["steps"]["image_analysis"] = {"status": "in_progress"}
        image_result = analyze_image(image_path)
        
        if not image_result["success"]:
            # Continue with fallback values
            result["steps"]["image_analysis"] = {
                "status": "completed_with_fallback",
                "warning": image_result.get("error"),
                "colors": image_result["colors"],
                "chart_analysis": image_result["chart_analysis"]
            }
        else:
            result["steps"]["image_analysis"] = {
                "status": "completed",
                "colors": image_result["colors"],
                "chart_analysis": image_result["chart_analysis"]
            }
        
        # Step 3: Match and create chart
        result["steps"]["chart_creation"] = {"status": "in_progress"}
        
        if not dataset_name:
            dataset_name = f"{scrape_result['series_id']} - {scrape_result['title']}"
        
        match_result = match_and_create_chart(
            csv_path=scrape_result["csv_path"],
            series_title=scrape_result["title"],
            image_analysis=image_result,
            dataset_name=dataset_name
        )
        
        if not match_result["success"]:
            result["steps"]["chart_creation"] = {"status": "failed", "error": match_result["error"]}
            result["error"] = f"Chart creation failed: {match_result['error']}"
            return result
        
        result["steps"]["chart_creation"] = {
            "status": "completed",
            "dataset_id": match_result["dataset_id"],
            "items": match_result["items"]
        }
        
        # Success!
        result["success"] = True
        result["dataset_id"] = match_result["dataset_id"]
        result["chart_config"] = match_result["chart_config"]
        result["series_info"] = {
            "id": scrape_result["series_id"],
            "title": scrape_result["title"],
            "source_url": scrape_result["source_url"]
        }
        
        return result
    
    except Exception as e:
        result["error"] = f"Unexpected error: {str(e)}"
        return result


def get_progress_message(result):
    """Generate user-friendly progress message"""
    steps = result.get("steps", {})
    
    if "scraping" in steps:
        if steps["scraping"]["status"] == "in_progress":
            return "Downloading data from FRED..."
        elif steps["scraping"]["status"] == "failed":
            return f"❌ Failed to download from FRED: {steps['scraping']['error']}"
        elif steps["scraping"]["status"] == "completed":
            return f"✅ Downloaded {steps['scraping']['series_id']}: {steps['scraping']['title']}"
    
    if "image_analysis" in steps:
        if steps["image_analysis"]["status"] == "in_progress":
            return "Analyzing reference image..."
        elif steps["image_analysis"]["status"] == "completed":
            colors = steps["image_analysis"]["colors"]
            chart_type = steps["image_analysis"]["chart_analysis"].get("chart_type", "chart")
            return f"✅ Detected {chart_type} with {len(colors)} colors"
        elif steps["image_analysis"]["status"] == "completed_with_fallback":
            return f"⚠️ Image analysis partial: {steps['image_analysis']['warning']}"
    
    if "chart_creation" in steps:
        if steps["chart_creation"]["status"] == "in_progress":
            return "Creating chart..."
        elif steps["chart_creation"]["status"] == "failed":
            return f"❌ Failed to create chart: {steps['chart_creation']['error']}"
        elif steps["chart_creation"]["status"] == "completed":
            return f"✅ Chart created successfully!"
    
    return "Processing..."
