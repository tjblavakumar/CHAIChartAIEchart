# Developer Guide - Chart AI Assistant

Technical documentation for developers and maintainers.

## Table of Contents
1. [Installation & Setup](#installation--setup)
2. [Architecture Overview](#architecture-overview)
3. [Key Systems](#key-systems)
4. [API Reference](#api-reference)
5. [Customization Guide](#customization-guide)
6. [Testing](#testing)
7. [Deployment](#deployment)

---

## Installation & Setup

### Prerequisites
- Python 3.9+
- Node.js 16+
- AWS Account (for Bedrock LLM)

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Unix/Mac

# Install dependencies
pip install -r requirements.txt
```

**requirements.txt:**
```
fastapi==0.104.1
uvicorn==0.24.0
pandas==2.1.3
openpyxl==3.1.2
python-multipart==0.0.6
boto3==1.29.7
numpy>=1.26.4
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Key packages:
# - react@18.2.0
# - echarts@5.4.3
# - antd@5.11.5
# - axios@1.6.2
# - html2canvas@1.4.1
```

### AWS Configuration

**backend/config.py:**
```python
AWS_REGION = "us-west-2"
AWS_BEDROCK_MODEL = "anthropic.claude-3-5-sonnet-20241022-v2:0"

# Set credentials via environment or AWS CLI
# aws configure
```

**Required AWS Permissions:**
- bedrock:InvokeModel
- bedrock:InvokeModelWithResponseStream

### Environment Variables

**Optional .env file:**
```
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=us-west-2
```

### Database Initialization

SQLite database auto-creates on first dataset upload:
- Location: `backend/storage/chart_ai.db`
- Tables: datasets, items, data_points, charts

---

## Architecture Overview

### Backend (FastAPI)

```
backend/
├── main.py                  # FastAPI app entry point
├── config.py                # Configuration settings
├── api/                     # API route handlers
│   ├── datasets.py          # Dataset CRUD operations
│   ├── charts.py            # Chart CRUD operations
│   └── llm.py               # LLM chat endpoints
├── services/                # Business logic layer
│   ├── dataset_service.py   # Data ingestion & processing
│   ├── chart_service.py     # Chart generation logic
│   ├── chat_service.py      # AI chat orchestration
│   └── analysis_service.py  # Statistical analysis engine
├── models/                  # Pydantic schemas
│   ├── dataset.py
│   ├── chart.py
│   └── llm.py
├── db/                      # Database layer
│   └── database.py          # SQLite connection & queries
└── storage/                 # File storage
    ├── uploads/             # Uploaded Excel/CSV files
    └── chart_ai.db          # SQLite database
```

### Frontend (React)

```
frontend/src/
├── main.jsx                 # React entry point
├── App.jsx                  # Main app with routing
├── App.css                  # Global styles
├── pages/                   # Page components
│   ├── DatasetList.jsx      # Dataset management
│   ├── DatasetDetail.jsx    # Hierarchical item viewer
│   ├── ChartBuilder.jsx     # Interactive chart builder
│   └── SavedCharts.jsx      # Saved charts gallery
├── components/              # Reusable components
│   └── FloatingChatbot.jsx  # AI assistant chat panel
└── services/                # API client
    └── api.js               # Axios HTTP client
```

### Data Flow

```
User Upload (Excel/CSV)
    ↓
Dataset Service (Wide → Long Conversion)
    ↓
SQLite Database (Normalized Storage)
    ↓
Chart Builder (Series Selection)
    ↓
ECharts Rendering (Visualization)
    ↓
AI Assistant (Analysis & Suggestions)
    ↓
Export (PNG with Annotations)
```

---

## Key Systems

### 1. Data Ingestion Pipeline

**File:** `backend/services/dataset_service.py`

**Process:**
1. **Upload** - Receive Excel/CSV file
2. **Parse** - Read with pandas
3. **Detect Hierarchy** - Analyze item names for levels
4. **Convert Format** - Wide → Long (date, item, value)
5. **Parse Dates** - Handle YYYYMnn, YYYYQn, YYYY
6. **Store** - Insert into SQLite (datasets, items, data_points)

**Hierarchy Detection:**
```python
def detect_hierarchy(item_name):
    # Split by common separators: >, |, -, :
    # Example: "GDP > Personal Consumption > Services"
    # Returns: ["GDP", "Personal Consumption", "Services"]
    levels = item_name.split('>')
    return [level.strip() for level in levels]
```

**Wide to Long Conversion:**
```python
# Wide format:
# Item       | 2020M01 | 2020M02 | 2020M03
# GDP        | 100     | 102     | 105
# PCE        | 50      | 51      | 52

# Long format:
# date     | item | value
# 2020M01  | GDP  | 100
# 2020M02  | GDP  | 102
# 2020M01  | PCE  | 50
```

**Date Parsing:**
```python
def parse_date(date_str):
    # YYYYMnn → YYYY-MM (e.g., 2020M01 → 2020-01)
    # YYYYQn  → YYYY-MM (e.g., 2020Q1 → 2020-01)
    # YYYY    → YYYY-01 (e.g., 2020 → 2020-01)
    if 'M' in date_str:
        return f"{date_str[:4]}-{date_str[5:]}"
    elif 'Q' in date_str:
        quarter = int(date_str[5:])
        month = (quarter - 1) * 3 + 1
        return f"{date_str[:4]}-{month:02d}"
    else:
        return f"{date_str}-01"
```

### 2. Two-Stage Analysis Engine

**Stage 1: Statistical Analysis**

**File:** `backend/services/analysis_service.py`

**Calculations:**

1. **Trend Analysis**
```python
def calculate_trend(values):
    # Linear regression slope
    x = np.arange(len(values))
    y = np.array(values)
    slope = np.polyfit(x, y, 1)[0]
    
    # Classify trend
    if slope > 0.1: return "strong_upward"
    elif slope > 0.02: return "moderate_upward"
    elif slope < -0.1: return "strong_downward"
    elif slope < -0.02: return "moderate_downward"
    else: return "stable"
```

2. **Volatility Assessment**
```python
def calculate_volatility(values):
    # Coefficient of variation
    mean = np.mean(values)
    std = np.std(values)
    cv = (std / mean) * 100
    
    if cv < 5: return "low"
    elif cv < 15: return "moderate"
    else: return "high"
```

3. **Anomaly Detection**
```python
def detect_anomalies(values):
    # Z-score analysis
    mean = np.mean(values)
    std = np.std(values)
    z_scores = [(v - mean) / std for v in values]
    
    # Flag values with |z-score| > 2.5
    anomalies = [
        {"index": i, "value": v, "z_score": z}
        for i, (v, z) in enumerate(zip(values, z_scores))
        if abs(z) > 2.5
    ]
    return anomalies
```

4. **Key Shift Detection**
```python
def detect_shifts(values, window=3):
    # Sliding window slope comparison
    slopes = []
    for i in range(len(values) - window):
        window_values = values[i:i+window]
        slope = np.polyfit(range(window), window_values, 1)[0]
        slopes.append(slope)
    
    # Find significant slope changes
    slope_changes = np.diff(slopes)
    threshold = np.std(slope_changes) * 2
    
    shifts = [
        {"index": i, "type": "acceleration" if change > 0 else "deceleration"}
        for i, change in enumerate(slope_changes)
        if abs(change) > threshold
    ]
    return shifts[:3]  # Top 3 shifts
```

**Stage 2: LLM Narrative Generation**

**File:** `backend/services/chat_service.py`

**Enhanced Prompt:**
```python
def build_executive_summary_prompt(chart_data, statistical_insights):
    prompt = f"""You are an economist analyzing time-series data.

STATISTICAL ANALYSIS:
{json.dumps(statistical_insights, indent=2)}

CHART DATA:
{json.dumps(chart_data, indent=2)}

Generate an executive summary with:

KEY POINTS (2-3 bullets):
• Most important findings with specific numbers
• Use percentages, growth rates, absolute changes

TRENDS (2-3 bullets):
• Direction and momentum
• Growth rates and volatility
• Comparison across series

ANOMALIES & SHIFTS (if any):
• Unusual patterns with dates
• Structural breaks or inflection points
• Statistical significance

IMPLICATIONS (2-3 bullets):
• Decision-maker insights
• Risks and opportunities
• Forward-looking considerations

Use \\n for line breaks. Be concise and quantitative."""

    return prompt
```

**Request Detection:**
```python
def detect_request_type(message):
    message_lower = message.lower()
    
    return {
        "is_summary_request": any(kw in message_lower for kw in 
            ["executive summary", "key insights", "analyze", "trends"]),
        "is_help_request": any(kw in message_lower for kw in 
            ["how to", "help", "tutorial", "guide"]),
        "is_data_selection": any(kw in message_lower for kw in 
            ["select data", "choose indicators", "which data"]),
        "is_chart_type": any(kw in message_lower for kw in 
            ["chart type", "visualization", "best chart"])
    }
```

### 3. Chart Service

**File:** `backend/services/chart_service.py`

**Chart Configuration:**
```python
def build_chart_config(series_groups, settings):
    config = {
        "title": {"text": settings.get("title", "")},
        "legend": build_legend_config(settings),
        "xAxis": build_xaxis_config(settings),
        "yAxis": build_yaxis_config(settings),
        "series": build_series_config(series_groups),
        "toolbox": build_toolbox_config(settings),
        "grid": {"left": "10%", "right": "10%"},
        "tooltip": {"trigger": "axis"}
    }
    return config
```

**Series Configuration:**
```python
def build_series_config(series_groups):
    series = []
    for group in series_groups:
        series.append({
            "name": group["name"],
            "type": group["chart_type"],  # line, bar, area
            "data": group["data"],
            "color": group["color"],
            "yAxisIndex": 1 if group.get("use_right_axis") else 0,
            "stack": "total" if group.get("stacked") else None,
            "areaStyle": {} if group["chart_type"] == "area" else None
        })
    return series
```

### 4. UI Enhancement System

**Color-Coded Sections:**

**File:** `frontend/src/pages/ChartBuilder.jsx`

```jsx
const sectionStyles = {
  seriesGroups: {
    background: 'linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%)',
    borderColor: '#91d5ff',
    color: '#0050b3'
  },
  chartSettings: {
    background: 'linear-gradient(135deg, #f0f5ff 0%, #d6e4ff 100%)',
    borderColor: '#adc6ff',
    color: '#1d39c4'
  },
  legendSettings: {
    background: 'linear-gradient(135deg, #fff7e6 0%, #ffd591 100%)',
    borderColor: '#ffa940',
    color: '#ad6800'
  },
  axesSettings: {
    background: 'linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%)',
    borderColor: '#95de64',
    color: '#389e0d'
  }
};
```

**Navigation Bar:**

**File:** `frontend/src/App.jsx`

```jsx
const Navigation = () => (
  <nav style={{
    background: 'linear-gradient(90deg, #1890ff 0%, #096dd9 100%)',
    position: 'sticky',
    top: 0,
    zIndex: 1000
  }}>
    <div className="brand">
      📊 Chart AI Assistant
    </div>
    <div className="menu">
      <NavLink to="/datasets">📁 Datasets</NavLink>
      <NavLink to="/saved-charts">💾 Saved Charts</NavLink>
      <NavLink to="/frbsf-demo">🎨 FRBSF Template</NavLink>
    </div>
  </nav>
);
```

---

## API Reference

### Datasets API

**Upload Dataset**
```http
POST /datasets/upload
Content-Type: multipart/form-data

file: <Excel/CSV file>
name: "Dataset Name"
description: "Optional description"

Response:
{
  "id": 1,
  "name": "Dataset Name",
  "filename": "data.xlsx",
  "item_count": 402,
  "data_point_count": 300000,
  "created_at": "2024-01-01T00:00:00"
}
```

**List Datasets**
```http
GET /datasets

Response:
[
  {
    "id": 1,
    "name": "Dataset Name",
    "item_count": 402,
    "created_at": "2024-01-01T00:00:00"
  }
]
```

**Get Dataset Items**
```http
GET /datasets/{dataset_id}/items

Response:
[
  {
    "id": 1,
    "name": "GDP > Personal Consumption",
    "hierarchy_level": 2,
    "parent_id": null
  }
]
```

**Get Data Points**
```http
GET /datasets/{dataset_id}/data
?item_ids=1,2,3
&start_date=2020-01-01
&end_date=2024-12-31

Response:
[
  {
    "date": "2020-01-01",
    "item_id": 1,
    "item_name": "GDP",
    "value": 100.5
  }
]
```

### Charts API

**Save Chart**
```http
POST /charts
Content-Type: application/json

{
  "dataset_id": 1,
  "name": "Chart Name",
  "description": "Optional",
  "config": {
    "series_groups": [...],
    "settings": {...}
  }
}

Response:
{
  "id": 1,
  "name": "Chart Name",
  "created_at": "2024-01-01T00:00:00"
}
```

**List Charts**
```http
GET /charts?dataset_id=1

Response:
[
  {
    "id": 1,
    "name": "Chart Name",
    "dataset_id": 1,
    "created_at": "2024-01-01T00:00:00"
  }
]
```

**Get Chart**
```http
GET /charts/{chart_id}

Response:
{
  "id": 1,
  "name": "Chart Name",
  "config": {...},
  "created_at": "2024-01-01T00:00:00"
}
```

### LLM API

**Chat with Chart**
```http
POST /llm/chat
Content-Type: application/json

{
  "dataset_id": 1,
  "chart_data": {...},
  "annotations": [...],
  "executive_summary": "...",
  "message": "Generate executive summary",
  "chat_history": [...]
}

Response:
{
  "message": "Here's the analysis...",
  "actions": [
    {
      "type": "update_summary",
      "value": "New summary text",
      "label": "Update Executive Summary"
    }
  ]
}
```

---

## Customization Guide

### Adding New Chart Types

**1. Update Frontend (ChartBuilder.jsx):**
```jsx
const chartTypes = [
  { value: 'line', label: 'Line' },
  { value: 'bar', label: 'Bar' },
  { value: 'area', label: 'Area' },
  { value: 'scatter', label: 'Scatter' },  // NEW
];
```

**2. Update ECharts Config:**
```jsx
series: [{
  type: 'scatter',
  symbolSize: 10,
  data: data
}]
```

### Custom Color Schemes

**Define Palette:**
```jsx
const colorSchemes = {
  default: ['#5470c6', '#91cc75', '#fac858'],
  professional: ['#003f5c', '#58508d', '#bc5090'],
  pastel: ['#fbb4ae', '#b3cde3', '#ccebc5'],
  custom: ['#your', '#colors', '#here']
};
```

**Apply to Series:**
```jsx
series.forEach((s, i) => {
  s.color = colorSchemes.professional[i % colorSchemes.professional.length];
});
```

### Custom AI Prompts

**File:** `backend/services/chat_service.py`

```python
def build_custom_prompt(request_type, context):
    prompts = {
        "data_selection": """You are a data analyst helping users select 
            the right indicators for visualization...""",
        
        "chart_type": """You are a visualization expert recommending 
            the best chart type based on data characteristics...""",
        
        "custom_analysis": """Your custom prompt here..."""
    }
    return prompts.get(request_type, prompts["data_selection"])
```

### Database Schema Extensions

**Add New Table:**
```python
# backend/db/database.py

def create_annotations_table():
    conn = get_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS annotations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            chart_id INTEGER,
            text TEXT,
            x INTEGER,
            y INTEGER,
            formatting TEXT,
            FOREIGN KEY (chart_id) REFERENCES charts(id)
        )
    """)
    conn.commit()
```

### Custom Export Formats

**Add PDF Export:**
```jsx
// frontend/src/pages/ChartBuilder.jsx

import jsPDF from 'jspdf';

const exportToPDF = async () => {
  const canvas = await html2canvas(chartRef.current);
  const imgData = canvas.toDataURL('image/png');
  
  const pdf = new jsPDF();
  pdf.addImage(imgData, 'PNG', 10, 10, 190, 100);
  pdf.save(`${chartName}.pdf`);
};
```

---

## Testing

### Backend Tests

**Test Statistical Analysis:**
```bash
cd backend
python test_analysis.py
```

**Output:**
```
STAGE 1: STATISTICAL ANALYSIS OUTPUT
[SERIES ANALYSIS]:
{
  "name": "PCE",
  "trend": "strong_upward",
  "volatility": "high",
  "avg_growth_rate": 2.95
}
[ANOMALIES DETECTED]:
  • PCE at 2022-07: 4.5 (z-score: 2.8)
```

**Unit Tests (Future):**
```python
# tests/test_analysis_service.py

def test_trend_calculation():
    values = [1, 2, 3, 4, 5]
    trend = calculate_trend(values)
    assert trend == "strong_upward"

def test_anomaly_detection():
    values = [1, 1, 1, 10, 1, 1]
    anomalies = detect_anomalies(values)
    assert len(anomalies) == 1
    assert anomalies[0]["index"] == 3
```

### Frontend Tests

**Component Tests (Future):**
```jsx
// tests/ChartBuilder.test.jsx

import { render, screen } from '@testing-library/react';
import ChartBuilder from '../pages/ChartBuilder';

test('renders chart builder', () => {
  render(<ChartBuilder />);
  expect(screen.getByText('Series Groups')).toBeInTheDocument();
});
```

### Integration Tests

**API Tests:**
```python
# tests/test_api.py

import requests

def test_upload_dataset():
    files = {'file': open('test_data.xlsx', 'rb')}
    response = requests.post('http://localhost:8001/datasets/upload', files=files)
    assert response.status_code == 200
    assert 'id' in response.json()
```

### Manual Testing Checklist

- [ ] Upload Excel/CSV dataset
- [ ] Verify hierarchy detection
- [ ] Create chart with multiple series
- [ ] Test all chart types (line, bar, area)
- [ ] Add and drag annotations
- [ ] Enable floating legend
- [ ] Chat with AI assistant
- [ ] Generate executive summary
- [ ] Apply AI suggestions
- [ ] Export chart as image
- [ ] Save and reload chart

---

## Deployment

### Production Considerations

**Backend:**
- Use production ASGI server (Gunicorn + Uvicorn)
- Enable CORS for specific origins
- Set up logging and monitoring
- Use environment variables for secrets
- Configure database backups
- Set up SSL/TLS

**Frontend:**
- Build production bundle: `npm run build`
- Serve with Nginx or Apache
- Enable gzip compression
- Configure CDN for static assets
- Set up error tracking (Sentry)

**AWS:**
- Use IAM roles instead of access keys
- Set up VPC for Bedrock access
- Configure CloudWatch logging
- Set up cost alerts
- Use AWS Secrets Manager

### Docker Deployment (Future)

**Dockerfile (Backend):**
```dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
```

**Dockerfile (Frontend):**
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
CMD ["npm", "run", "preview"]
```

**docker-compose.yml:**
```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "8001:8001"
    environment:
      - AWS_REGION=us-west-2
    volumes:
      - ./backend/storage:/app/storage
  
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend
```

### Performance Optimization

**Backend:**
- Add Redis caching for frequent queries
- Use connection pooling for database
- Implement pagination for large datasets
- Compress API responses
- Use async/await for I/O operations

**Frontend:**
- Code splitting with React.lazy()
- Memoize expensive computations
- Virtualize long lists
- Debounce user inputs
- Optimize ECharts rendering

### Security Best Practices

- Validate all user inputs
- Sanitize file uploads
- Use parameterized SQL queries
- Implement rate limiting
- Set up HTTPS only
- Configure CORS properly
- Use secure session management
- Regular dependency updates
- Audit logs for sensitive operations

---

## Troubleshooting

### Backend Issues

**Port already in use:**
```bash
# Windows
netstat -ano | findstr :8001
taskkill /PID <PID> /F

# Unix/Mac
lsof -ti:8001 | xargs kill -9
```

**AWS Bedrock errors:**
- Check credentials: `aws sts get-caller-identity`
- Verify region supports Bedrock
- Check model ID is correct
- Review IAM permissions

**Database locked:**
- Close all connections
- Delete `chart_ai.db-journal` file
- Restart backend

### Frontend Issues

**Build errors:**
```bash
# Clear cache
rm -rf node_modules package-lock.json
npm install
```

**API connection failed:**
- Check backend is running
- Verify CORS configuration
- Check network tab in browser
- Review API base URL in `api.js`

### Performance Issues

**Slow chart rendering:**
- Reduce number of data points
- Use data sampling for large datasets
- Disable animations
- Optimize series configuration

**High memory usage:**
- Limit chat history size
- Clear unused chart instances
- Optimize image export resolution

---

## Contributing

### Code Style

**Python (Backend):**
- Follow PEP 8
- Use type hints
- Document functions with docstrings
- Max line length: 100 characters

**JavaScript (Frontend):**
- Use ES6+ syntax
- Follow Airbnb style guide
- Use functional components
- PropTypes for type checking

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/your-feature
```

### Commit Messages

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Formatting
- `refactor:` Code restructuring
- `test:` Tests
- `chore:` Maintenance

---

## Resources

**Documentation:**
- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [React Docs](https://react.dev/)
- [ECharts Docs](https://echarts.apache.org/)
- [AWS Bedrock Docs](https://docs.aws.amazon.com/bedrock/)

**Tools:**
- [Postman](https://www.postman.com/) - API testing
- [React DevTools](https://react.dev/learn/react-developer-tools) - React debugging
- [AWS CLI](https://aws.amazon.com/cli/) - AWS management

---

**Questions?** Check the [User Guide](USER_GUIDE.md) or review the code comments.
