# Chart Cloner - Phase 1 Backend Complete ✅

## Overview
The Chart Cloner feature allows users to automatically recreate charts by providing:
1. A FRED URL (e.g., https://fred.stlouisfed.org/series/PCE/)
2. A reference chart image (for color palette and style)

The system automatically downloads data, analyzes the image, and creates a matching chart.

---

## Backend Architecture

### Module Structure
```
backend/
├── chartcloner/                    # NEW MODULE
│   ├── __init__.py
│   ├── fred_scraper.py            # Download data from FRED
│   ├── image_analyzer.py          # Claude Vision + color extraction
│   ├── chart_matcher.py           # Match data to image analysis
│   └── cloner_service.py          # Orchestrator
└── api/
    └── chartcloner.py             # API routes
```

---

## Components

### 1. FRED Scraper (`fred_scraper.py`)

**Purpose:** Download CSV data from FRED website

**Functions:**
- `extract_series_id(url)` - Extract series ID from URL
- `get_series_metadata(series_id)` - Get title and metadata
- `download_csv(series_id, storage_path)` - Download CSV file
- `scrape_fred(url, storage_path)` - Main function

**Example:**
```python
result = scrape_fred('https://fred.stlouisfed.org/series/PCE/')
# Returns: {
#   "success": True,
#   "series_id": "PCE",
#   "title": "Personal Consumption Expenditures",
#   "csv_path": "backend/storage/chartcloner/fred_PCE_20250101_120000.csv"
# }
```

**Error Handling:**
- Invalid URL format → Clear error message
- Network failure → Retry suggestion
- Series not found → Verify series ID

---

### 2. Image Analyzer (`image_analyzer.py`)

**Purpose:** Extract colors and analyze chart structure

**Functions:**
- `extract_color_palette(image_path, n_colors=8)` - K-means color extraction
- `analyze_chart_with_claude(image_path)` - Claude Vision API analysis
- `analyze_image(image_path)` - Combined analysis

**Claude Vision Analysis:**
- Chart type (line, bar, area, etc.)
- Axis labels (X and Y)
- Chart title
- Number of series
- Series names from legend
- Annotations
- Grid/legend presence

**Color Extraction:**
- Uses K-means clustering on image pixels
- Filters out white/background colors
- Returns 8 dominant colors as hex codes
- Fallback to default palette if extraction fails

**Example:**
```python
result = analyze_image('reference_chart.png')
# Returns: {
#   "success": True,
#   "colors": ["#1f77b4", "#ff7f0e", "#2ca02c", ...],
#   "chart_analysis": {
#     "chart_type": "line",
#     "x_axis_label": "Date",
#     "y_axis_label": "Billions of Dollars",
#     "title": "Personal Consumption Expenditures",
#     "series_count": 1,
#     "has_grid": True,
#     "has_legend": False
#   }
# }
```

---

### 3. Chart Matcher (`chart_matcher.py`)

**Purpose:** Combine data with image analysis to create chart config

**Functions:**
- `match_and_create_chart(csv_path, series_title, image_analysis, dataset_name)`

**Process:**
1. Ingest CSV data using existing `dataset_service`
2. Get items from database
3. Extract chart configuration from image analysis
4. Map colors to series
5. Build chart config object

**Output:**
```python
{
  "success": True,
  "dataset_id": 7,
  "chart_config": {
    "dataset_id": 7,
    "chart_type": "line",
    "title": "Personal Consumption Expenditures",
    "x_axis_label": "Date",
    "y_axis_label": "Billions of Dollars",
    "selected_items": [42],
    "colors": ["#1f77b4"],
    "show_grid": True,
    "show_legend": False,
    "annotations": []
  },
  "items": [{"id": 42, "name": "PCE"}]
}
```

---

### 4. Cloner Service (`cloner_service.py`)

**Purpose:** Orchestrate entire cloning process

**Functions:**
- `clone_chart(fred_url, image_path, dataset_name)` - Main orchestrator
- `get_progress_message(result)` - User-friendly progress messages

**Process Flow:**
```
1. Scrape FRED → Download CSV
   ↓
2. Analyze Image → Extract colors + chart structure
   ↓
3. Match & Create → Ingest data + build chart config
   ↓
4. Return Result → dataset_id + chart_config
```

**Progress Tracking:**
Each step reports status:
- `in_progress` - Currently running
- `completed` - Success
- `completed_with_fallback` - Partial success (e.g., image analysis failed, using defaults)
- `failed` - Error occurred

---

## API Endpoints

### POST `/chartcloner/clone`
**Main endpoint to clone a chart**

**Request:**
- `fred_url` (form): FRED series URL
- `reference_image` (file): Chart image
- `dataset_name` (form, optional): Custom dataset name

**Response:**
```json
{
  "success": true,
  "message": "Chart cloned successfully!",
  "dataset_id": 7,
  "chart_config": { ... },
  "series_info": {
    "id": "PCE",
    "title": "Personal Consumption Expenditures",
    "source_url": "https://fred.stlouisfed.org/series/PCE/"
  },
  "steps": {
    "scraping": { "status": "completed", ... },
    "image_analysis": { "status": "completed", ... },
    "chart_creation": { "status": "completed", ... }
  }
}
```

### POST `/chartcloner/validate-url`
**Validate FRED URL before processing**

**Request:**
- `fred_url` (form): FRED series URL

**Response:**
```json
{
  "success": true,
  "valid": true,
  "series_id": "PCE",
  "title": "Personal Consumption Expenditures"
}
```

### POST `/chartcloner/analyze-image`
**Preview image analysis without downloading data**

**Request:**
- `image` (file): Chart image

**Response:**
```json
{
  "success": true,
  "colors": ["#1f77b4", "#ff7f0e", ...],
  "chart_analysis": {
    "chart_type": "line",
    "x_axis_label": "Date",
    "y_axis_label": "Value",
    ...
  }
}
```

---

## Error Handling

### Clear Error Messages

**Invalid FRED URL:**
```
"Invalid FRED URL. Expected format: https://fred.stlouisfed.org/series/SERIESID"
```

**Network Failure:**
```
"Failed to download CSV from FRED: Connection timeout. Please check your internet connection and try again."
```

**Image Analysis Failure:**
```
"Image analysis failed: Unable to detect chart type. Using default settings."
```

**No Data Found:**
```
"No data found in CSV file. Please verify the FRED series has available data."
```

---

## Dependencies Added

```
requests>=2.31.0      # HTTP requests for FRED scraping
Pillow>=10.0.0        # Image processing
scikit-learn>=1.3.0   # K-means clustering for colors
```

---

## Testing

Run test script:
```bash
cd backend
python test_chartcloner.py
```

Expected output:
```
[TEST 1: FRED Scraper]
✓ Success: True
✓ Series ID: PCE
✓ Title: Personal Consumption Expenditures
✓ CSV Downloaded: backend/storage/chartcloner/fred_PCE_...csv

[TEST 2: Image Analyzer]
✓ Module loaded successfully

[TEST 3: Chart Matcher]
✓ Module loaded successfully

[TEST 4: Cloner Service]
✓ Service orchestrator loaded

✅ ALL BACKEND MODULES LOADED SUCCESSFULLY!
```

---

## Next Steps (Phase 2: Frontend)

1. Create `ChartCloner.jsx` wizard page
2. Add navigation menu item
3. Build 3-step wizard:
   - Step 1: Input (URL + Image)
   - Step 2: Processing (progress indicators)
   - Step 3: Review (preview + adjust)
4. Integrate with existing chart builder

---

## Configuration

**AWS Bedrock (Claude Vision):**
- Model: Uses `BEDROCK_MODEL_ID` from `config.py`
- Region: Uses `AWS_REGION` from `config.py`
- Fallback: If Claude Vision fails, uses basic CV analysis

**Storage:**
- CSV files: `backend/storage/chartcloner/`
- Images: `backend/storage/chartcloner/images/`
- Temp files: `backend/storage/chartcloner/temp/`

---

## Status: Phase 1 Complete ✅

**Completed:**
- ✅ FRED scraper with error handling
- ✅ Image analyzer (Claude Vision + color extraction)
- ✅ Chart matcher (data + image → config)
- ✅ Orchestrator service with progress tracking
- ✅ API endpoints (clone, validate, analyze)
- ✅ Error handling with clear messages
- ✅ Documentation

**Ready for:**
- Phase 2: Frontend wizard UI
- Integration testing with real FRED data
- End-to-end testing with reference images
