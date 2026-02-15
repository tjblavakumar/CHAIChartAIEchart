"""
FRED Scraper
Scrapes FRED website to download CSV data files
"""

import re
import requests
from pathlib import Path
from datetime import datetime


def extract_series_id(url):
    """Extract FRED series ID from URL or detect graph URL"""
    # Series URL: https://fred.stlouisfed.org/series/PCE/ -> PCE
    series_match = re.search(r'/series/([A-Z0-9]+)', url, re.IGNORECASE)
    if series_match:
        return {'type': 'series', 'series_id': series_match.group(1)}
    
    # Graph URL: https://fred.stlouisfed.org/graph/?g=1wmdD
    graph_match = re.search(r'/graph/\?g=([a-zA-Z0-9]+)', url)
    if graph_match:
        return {'type': 'graph', 'graph_id': graph_match.group(1)}
    
    raise ValueError("Invalid FRED URL. Expected format: https://fred.stlouisfed.org/series/SERIESID or https://fred.stlouisfed.org/graph/?g=GRAPHID")


def extract_series_from_graph(graph_id):
    """Extract all series IDs from a FRED graph page"""
    url = f"https://fred.stlouisfed.org/graph/?g={graph_id}"
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        
        # Extract series IDs from the page
        # Look for patterns like: "id":"PCE" or id=PCE in the HTML/JavaScript
        series_ids = re.findall(r'["\']id["\']\s*:\s*["\']([A-Z0-9]+)["\']', response.text, re.IGNORECASE)
        
        # Also try alternative pattern
        if not series_ids:
            series_ids = re.findall(r'id=([A-Z0-9]+)', response.text)
        
        # Remove duplicates while preserving order
        seen = set()
        unique_series = []
        for sid in series_ids:
            sid_upper = sid.upper()
            if sid_upper not in seen and len(sid_upper) > 1:  # Filter out single chars
                seen.add(sid_upper)
                unique_series.append(sid_upper)
        
        if not unique_series:
            raise ValueError("Could not extract series IDs from graph page")
        
        # Get metadata for each series
        series_list = []
        for series_id in unique_series[:10]:  # Limit to first 10 series
            try:
                metadata = get_series_metadata(series_id)
                series_list.append(metadata)
            except:
                # Skip series that fail to load
                continue
        
        return series_list
    
    except Exception as e:
        raise ValueError(f"Failed to extract series from graph: {str(e)}")


def get_series_metadata(series_id):
    """Get series title and metadata from FRED page"""
    url = f"https://fred.stlouisfed.org/series/{series_id}"
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        
        # Extract title from page
        title_match = re.search(r'<h1[^>]*>(.*?)</h1>', response.text, re.DOTALL)
        title = title_match.group(1).strip() if title_match else series_id
        # Clean HTML tags
        title = re.sub(r'<[^>]+>', '', title).strip()
        
        return {
            "series_id": series_id,
            "title": title,
            "url": url
        }
    except Exception as e:
        raise ValueError(f"Failed to fetch FRED page: {str(e)}")


def download_csv(series_id, storage_path):
    """Download CSV file from FRED"""
    # FRED CSV download URL pattern
    csv_url = f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={series_id}"
    
    try:
        response = requests.get(csv_url, timeout=30)
        response.raise_for_status()
        
        # Save to storage
        storage_dir = Path(storage_path)
        storage_dir.mkdir(parents=True, exist_ok=True)
        
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"fred_{series_id}_{timestamp}.csv"
        file_path = storage_dir / filename
        
        with open(file_path, 'wb') as f:
            f.write(response.content)
        
        return str(file_path)
    
    except requests.exceptions.RequestException as e:
        raise ValueError(f"Failed to download CSV from FRED: {str(e)}")


def scrape_fred(url, storage_path="backend/storage/chartcloner", selected_series_id=None):
    """
    Main function to scrape FRED and download data
    
    Args:
        url: FRED series or graph URL
        storage_path: Where to save downloaded CSV
        selected_series_id: For graph URLs, which series to download
    
    Returns:
        dict with series_id, title, csv_path OR series_list for selection
    """
    try:
        # Extract series ID or graph ID
        url_info = extract_series_id(url)
        
        if url_info['type'] == 'series':
            # Direct series URL - proceed normally
            series_id = url_info['series_id']
            metadata = get_series_metadata(series_id)
            csv_path = download_csv(series_id, storage_path)
            
            return {
                "success": True,
                "type": "series",
                "series_id": series_id,
                "title": metadata["title"],
                "csv_path": csv_path,
                "source_url": url
            }
        
        elif url_info['type'] == 'graph':
            # Graph URL - need series selection
            if selected_series_id:
                # User has selected a series, proceed with download
                metadata = get_series_metadata(selected_series_id)
                csv_path = download_csv(selected_series_id, storage_path)
                
                return {
                    "success": True,
                    "type": "series",
                    "series_id": selected_series_id,
                    "title": metadata["title"],
                    "csv_path": csv_path,
                    "source_url": url
                }
            else:
                # Extract series list for user selection
                series_list = extract_series_from_graph(url_info['graph_id'])
                
                return {
                    "success": True,
                    "type": "graph",
                    "graph_id": url_info['graph_id'],
                    "series_list": series_list,
                    "message": "This is a graph URL with multiple series. Please select one to clone."
                }
    
    except ValueError as e:
        return {
            "success": False,
            "error": str(e)
        }
    except Exception as e:
        return {
            "success": False,
            "error": f"Unexpected error: {str(e)}"
        }
