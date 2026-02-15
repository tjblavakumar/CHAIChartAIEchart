"""
Image Analyzer
Analyzes chart images using Claude Vision API and extracts color palette
"""

import base64
import json
from PIL import Image
import numpy as np
from sklearn.cluster import KMeans
from pathlib import Path
import boto3
from config import BEDROCK_REGION, BEDROCK_MODEL_CHAT


def extract_color_palette(image_path, n_colors=8):
    """
    Extract dominant colors from image using K-means clustering
    
    Args:
        image_path: Path to image file
        n_colors: Number of colors to extract
    
    Returns:
        List of hex color codes
    """
    try:
        # Load image
        img = Image.open(image_path)
        img = img.convert('RGB')
        
        # Resize for faster processing
        img.thumbnail((300, 300))
        
        # Convert to numpy array
        img_array = np.array(img)
        pixels = img_array.reshape(-1, 3)
        
        # Remove pure white pixels (255, 255, 255) but keep near-white
        mask = ~np.all(pixels == 255, axis=1)
        pixels = pixels[mask]
        
        if len(pixels) == 0:
            return ["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd"]
        
        # K-means clustering
        kmeans = KMeans(n_clusters=min(n_colors, len(pixels)), random_state=42, n_init=10)
        kmeans.fit(pixels)
        
        # Get cluster centers (dominant colors)
        colors = kmeans.cluster_centers_.astype(int)
        
        # Convert to hex
        hex_colors = ['#%02x%02x%02x' % (r, g, b) for r, g, b in colors]
        
        return hex_colors
    
    except Exception as e:
        # Fallback colors
        return ["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd", "#8c564b", "#e377c2", "#7f7f7f"]


def analyze_chart_with_claude(image_path):
    """
    Analyze chart image using Claude Vision API via Bedrock
    
    Args:
        image_path: Path to image file
    
    Returns:
        dict with chart_type, axis_labels, annotations, series_count
    """
    try:
        # Read and encode image
        with open(image_path, 'rb') as f:
            image_bytes = f.read()
        
        # Determine image format
        image_format = Path(image_path).suffix.lower().replace('.', '')
        if image_format == 'jpg':
            image_format = 'jpeg'
        
        # Create Bedrock client
        bedrock = boto3.client('bedrock-runtime', region_name=BEDROCK_REGION)
        
        # Prepare prompt
        prompt = """Analyze this chart image and provide the following information in JSON format:

1. chart_type: The type of chart (line, bar, area, scatter, pie, etc.)
2. x_axis_label: Label of the X-axis (if visible)
3. y_axis_label: Label of the Y-axis (if visible)
4. title: Chart title (if visible)
5. series_count: Number of data series visible in the chart
6. series_names: List of series names/labels from legend (if visible)
7. annotations: List of any text annotations or labels on the chart
8. has_grid: Boolean indicating if grid lines are present
9. has_legend: Boolean indicating if legend is present

Respond ONLY with valid JSON, no other text."""

        # Prepare request body
        request_body = {
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 2000,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image",
                            "source": {
                                "type": "base64",
                                "media_type": f"image/{image_format}",
                                "data": base64.b64encode(image_bytes).decode('utf-8')
                            }
                        },
                        {
                            "type": "text",
                            "text": prompt
                        }
                    ]
                }
            ]
        }
        
        # Call Bedrock
        response = bedrock.invoke_model(
            modelId=BEDROCK_MODEL_CHAT,
            body=json.dumps(request_body)
        )
        
        # Parse response
        response_body = json.loads(response['body'].read())
        content = response_body['content'][0]['text']
        
        # Extract JSON from response
        json_match = json.loads(content)
        
        return {
            "success": True,
            "analysis": json_match
        }
    
    except Exception as e:
        # Fallback to basic analysis
        return {
            "success": False,
            "error": str(e),
            "analysis": {
                "chart_type": "line",
                "x_axis_label": "Date",
                "y_axis_label": "Value",
                "title": "",
                "series_count": 1,
                "series_names": [],
                "annotations": [],
                "has_grid": True,
                "has_legend": False
            }
        }


def analyze_image(image_path):
    """
    Complete image analysis: colors + chart structure
    
    Args:
        image_path: Path to image file
    
    Returns:
        dict with colors and chart analysis
    """
    # Extract colors
    colors = extract_color_palette(image_path)
    
    # Analyze chart with Claude
    claude_result = analyze_chart_with_claude(image_path)
    
    return {
        "success": claude_result["success"],
        "colors": colors,
        "chart_analysis": claude_result.get("analysis", {}),
        "error": claude_result.get("error")
    }
