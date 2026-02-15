"""
Chart Cloner API Routes
"""

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pathlib import Path
from datetime import datetime
import shutil
from chartcloner.cloner_service import clone_chart, get_progress_message

router = APIRouter(prefix="/chartcloner", tags=["chartcloner"])


@router.post("/clone")
async def clone_chart_from_web(
    fred_url: str = Form(...),
    reference_image: UploadFile = File(...),
    dataset_name: str = Form(None),
    selected_series_id: str = Form(None)
):
    """
    Clone a chart from FRED URL using a reference image
    
    Args:
        fred_url: FRED series or graph URL
        reference_image: Reference chart image for style/colors
        dataset_name: Optional custom name for the dataset
        selected_series_id: For graph URLs, the selected series
    
    Returns:
        Cloning result with dataset_id and chart_config
    """
    try:
        # Validate FRED URL (support both series and graph URLs)
        if "fred.stlouisfed.org" not in fred_url.lower():
            raise HTTPException(
                status_code=400,
                detail="Invalid FRED URL. Expected format: https://fred.stlouisfed.org/series/SERIESID or https://fred.stlouisfed.org/graph/?g=..."
            )
        
        # Save uploaded image temporarily
        storage_dir = Path("backend/storage/chartcloner/images")
        storage_dir.mkdir(parents=True, exist_ok=True)
        
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        image_filename = f"ref_{timestamp}_{reference_image.filename}"
        image_path = storage_dir / image_filename
        
        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(reference_image.file, buffer)
        
        # Clone chart
        result = clone_chart(
            fred_url=fred_url,
            image_path=str(image_path),
            dataset_name=dataset_name,
            selected_series_id=selected_series_id
        )
        
        if not result["success"]:
            raise HTTPException(
                status_code=400,
                detail=result.get("error", "Chart cloning failed")
            )
        
        return {
            "success": True,
            "message": "Chart cloned successfully!",
            "dataset_id": result["dataset_id"],
            "chart_config": result["chart_config"],
            "series_info": result["series_info"],
            "steps": result["steps"]
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")


@router.post("/validate-url")
async def validate_fred_url(fred_url: str = Form(...), selected_series_id: str = Form(None)):
    """
    Validate FRED URL and get series info
    For graph URLs, returns list of series to choose from
    
    Args:
        fred_url: FRED series or graph URL
        selected_series_id: For graph URLs, the selected series
    
    Returns:
        Series metadata or series list for selection
    """
    try:
        from chartcloner.fred_scraper import scrape_fred
        
        result = scrape_fred(fred_url, selected_series_id=selected_series_id)
        
        if not result["success"]:
            return {
                "success": False,
                "valid": False,
                "error": result["error"]
            }
        
        if result["type"] == "graph":
            # Return series list for user selection
            return {
                "success": True,
                "valid": True,
                "type": "graph",
                "series_list": result["series_list"],
                "message": result["message"]
            }
        else:
            # Single series - return metadata
            return {
                "success": True,
                "valid": True,
                "type": "series",
                "series_id": result["series_id"],
                "title": result["title"]
            }
    
    except Exception as e:
        return {
            "success": False,
            "valid": False,
            "error": str(e)
        }


@router.post("/analyze-image")
async def analyze_reference_image(image: UploadFile = File(...)):
    """
    Analyze reference image and return detected properties
    
    Args:
        image: Reference chart image
    
    Returns:
        Image analysis (colors, chart type, etc.)
    """
    try:
        from chartcloner.image_analyzer import analyze_image
        
        # Save image temporarily
        storage_dir = Path("backend/storage/chartcloner/temp")
        storage_dir.mkdir(parents=True, exist_ok=True)
        
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        temp_path = storage_dir / f"temp_{timestamp}_{image.filename}"
        
        with open(temp_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
        
        # Analyze
        result = analyze_image(str(temp_path))
        
        # Clean up temp file
        temp_path.unlink()
        
        return {
            "success": result["success"],
            "colors": result["colors"],
            "chart_analysis": result["chart_analysis"],
            "error": result.get("error")
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")
