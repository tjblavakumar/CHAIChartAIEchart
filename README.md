# Chart AI Assistant

> Local Python/React web application for time-series data visualization with AI-powered insights

[![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688.svg)](https://fastapi.tiangolo.com/)
[![AWS Bedrock](https://img.shields.io/badge/AWS-Bedrock-FF9900.svg)](https://aws.amazon.com/bedrock/)

---

## 📋 Table of Contents

- [Quick Start](#-quick-start)
- [Features](#-features)
- [Installation](#-installation)
- [Usage Guide](#-usage-guide)
- [AI Assistant](#-ai-assistant)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Configuration](#-configuration)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 16+
- AWS Account with Bedrock access

### One-Command Start
```bash
start_all.bat
```
This automatically stops any running servers and starts both backend and frontend.

### Access Application
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8001/docs

### Stop Everything
```bash
stop_all.bat
```

---

## ✨ Features

### 📊 Data Management
- **Excel/CSV Upload** - Automatic wide-to-long format conversion
- **Hierarchy Detection** - Up to 6-level automatic detection
- **Date Parsing** - Supports YYYYMnn, YYYYQn, YYYY formats
- **Large Datasets** - Handles 300K+ data points efficiently
- **Data Quality** - Automatic validation and cleaning

### 📈 Chart Building
- **Interactive Builder** - Live preview with drag-and-drop
- **Multiple Chart Types** - Line, bar, area, stacked, horizontal bar
- **Date Range Filtering** - Flexible time period selection
- **Hierarchical Viewer** - Search and filter by level
- **Dual Axis Support** - Different scales for different units
- **Color Palettes** - FRBSF, Professional, Vibrant, Pastel themes

### 🎨 Customization
- **Floating Legend** - Draggable legend with custom positioning
- **Draggable Annotations** - Rich text formatting with color picker
- **Custom Colors** - Per-series color selection
- **Font Customization** - Title, axis, and legend font sizes
- **Background Colors** - Full color customization
- **Border Customization** - Adjustable annotation borders

### 🤖 AI Assistant
- **Natural Language Queries** - Ask questions in plain English
- **Two-Stage Analysis** - Statistical analysis + LLM insights
- **Executive Summaries** - Economist-perspective analysis
- **Auto-Apply Actions** - One-click chart modifications
- **Trend Analysis** - Automatic trend detection and explanation
- **Anomaly Detection** - Z-score based outlier identification
- **Time Period Adjustment** - Natural language date range changes

### 💾 Export & Save
- **Full Chart Export** - PNG export with all elements (annotations, legend)
- **High Resolution** - 2x scale for crisp images
- **Saved Charts Gallery** - Persistent storage with SQLite
- **Chart Cloning** - Duplicate and modify existing charts
- **Preference Saving** - Save default settings

---

## 🔧 Installation

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/ChartAIEchart.git
cd ChartAIEchart
```

### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Configure AWS credentials
copy config.template.py config.py
# Edit config.py with your AWS credentials
```

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install
```

### 4. Start Application
```bash
# From project root
start_all.bat
```

---

## 📖 Usage Guide

### Uploading Data

1. Navigate to **Datasets** page
2. Click **Upload Dataset**
3. Select Excel (.xlsx) or CSV file
4. System automatically:
   - Detects hierarchy structure
   - Converts wide format to long format
   - Parses dates
   - Creates SQLite database

**Supported Date Formats:**
- `YYYYMnn` - Monthly (e.g., 2024M01)
- `YYYYQn` - Quarterly (e.g., 2024Q1)
- `YYYY` - Annual (e.g., 2024)

### Building Charts

#### Step 1: Select Data (Series Groups)
- Click **+ Add Group** to create series
- Select items from hierarchical tree
- Use search to find indicators quickly
- Choose chart type per series (line, bar, area)
- Pick custom colors

#### Step 2: Configure Chart Settings
- **Chart Name** - For saving
- **Chart Title** - Display title
- **Color Palette** - FRBSF, Professional, Vibrant, Pastel
- **Title Font Size** - 12-32px
- **Line Width** - 1-5px
- **Background Color** - Any hex color
- **Start/End Date** - Filter date range

#### Step 3: Legend Settings
- **Position** - Top, bottom, left, right
- **Floating Legend** - Draggable overlay (recommended)
- **Font Size** - 10-20px
- **Show/Hide** - Toggle visibility

#### Step 4: Axis Settings
- **X-Axis Label** - Time axis label
- **Y-Axis Label** - Value axis label
- **Font Size** - 10-18px
- **Show Grid** - Toggle grid lines

#### Step 5: Generate & Save
1. Click **Generate Preview**
2. Review visualization
3. Add annotations if needed
4. Click **Save Chart**
5. Access from **Saved Charts**

### Adding Annotations

1. Generate chart preview
2. Click **+ Add Floating Note**
3. Drag annotation using handle (⋮⋮)
4. Click text to edit
5. Use toolbar to format:
   - **Font Size** (8-32px)
   - **Text Color**
   - **Background Color**
   - **Border Color** (NEW!)
   - **Bold/Italic**
   - **Bullet Points**

### Exporting Charts

1. Position all elements (legend, annotations)
2. Click **📥 Export as Image**
3. High-quality PNG downloads automatically
4. Includes all chart elements

---

## 🤖 AI Assistant

### Accessing the Assistant

Click the floating **👨💼** button (bottom-right corner) to open the AI chat panel.

### Quick Actions

Pre-built prompts for common tasks:
- **📊 Select Data** - Data selection guidance
- **📈 Chart Type** - Chart type recommendations
- **🎨 Customize** - Styling tips
- **❓ How to Use** - Tutorial and help
- **💡 Improve Chart** - Enhancement suggestions
- **✨ Enhance Summary** - Executive summary generation

### Chat Capabilities

**What AI Can Do:**
- ✅ Change chart type → Auto-applies
- ✅ Add annotations → Creates text boxes
- ✅ Update summary → Replaces executive text
- ✅ Change colors → Applies new scheme
- ✅ Adjust date range → Modifies filters (NEW!)
- ✅ Provide insights → Statistical analysis

**Example Prompts:**
- "Change to bar chart"
- "Show data from 2020 to 2023"
- "Add annotation about COVID-19 impact"
- "Generate executive summary"
- "What are the key trends?"
- "Change time period to last 5 years"

### Executive Summary Generation

**Two-Stage Analysis:**

**Stage 1: Statistical Analysis**
- Trend calculation (upward/downward/stable)
- Volatility assessment (low/moderate/high)
- Growth rates (period-over-period)
- Anomaly detection (z-score > 2.5)
- Structural breaks identification

**Stage 2: LLM Narrative**
- Economist perspective
- Quantitative metrics
- Structured format:
  - **KEY FINDINGS** - Most important insights
  - **TRENDS** - Direction and momentum
  - **ANOMALIES & SHIFTS** - Unusual patterns
  - **ECONOMIST'S VIEW** - Policy implications

**How to Use:**
1. Generate chart preview
2. Ask AI: "Generate executive summary"
3. Review AI analysis
4. Click **Update Executive Summary** button
5. Summary appears in text area
6. Edit if needed
7. Save chart with summary

---

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLite** - Lightweight database
- **AWS Bedrock** - Claude 3.5 Sonnet LLM
- **Pandas** - Data processing
- **NumPy** - Numerical computations
- **Boto3** - AWS SDK

### Frontend
- **React 18** - UI framework
- **Apache ECharts** - Visualization library
- **Ant Design** - UI components
- **Axios** - HTTP client
- **Vite** - Build tool
- **html2canvas** - Chart export

### Fonts
- **Ubuntu** - Primary font (professional, readable)

---

## 📁 Project Structure

```
ChartAIEchart/
├── backend/
│   ├── main.py                    # FastAPI application entry
│   ├── config.py                  # AWS credentials (gitignored)
│   ├── config.template.py         # Config template
│   ├── requirements.txt           # Python dependencies
│   ├── api/                       # API routes
│   │   ├── datasets.py           # Dataset CRUD
│   │   ├── charts.py             # Chart operations
│   │   ├── llm.py                # AI chat endpoints
│   │   ├── chartcloner.py        # Chart cloning
│   │   └── data_chat.py          # Data chatbot
│   ├── services/                  # Business logic
│   │   ├── dataset_service.py    # Data processing
│   │   ├── chart_service.py      # Chart generation
│   │   ├── chat_service.py       # AI chat logic
│   │   ├── analysis_service.py   # Statistical analysis
│   │   └── summary_service.py    # Summary generation
│   ├── models/                    # Pydantic schemas
│   │   └── schemas.py
│   ├── db/                        # Database
│   │   └── database.py
│   ├── chartcloner/               # Chart cloning feature
│   │   ├── cloner_service.py
│   │   ├── chart_matcher.py
│   │   ├── fred_scraper.py
│   │   └── image_analyzer.py
│   └── storage/                   # Data storage
│       ├── chartai.db            # SQLite database
│       └── uploads/              # Uploaded files
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── DatasetList.jsx   # Dataset management
│   │   │   ├── DatasetDetail.jsx # Dataset viewer
│   │   │   ├── ChartBuilder.jsx  # Main chart builder
│   │   │   └── SavedCharts.jsx   # Saved charts gallery
│   │   ├── components/
│   │   │   ├── FloatingChatbot.jsx      # AI assistant
│   │   │   ├── DraggableAnnotation.jsx  # Annotations
│   │   │   ├── DraggableLegend.jsx      # Floating legend
│   │   │   └── VerticalLineAnnotation.jsx
│   │   ├── services/
│   │   │   ├── api.js            # API client
│   │   │   └── colorPalettes.js  # Color schemes
│   │   ├── App.jsx               # Main app component
│   │   ├── App.css               # Global styles
│   │   └── main.jsx              # Entry point
│   ├── index.html                # HTML template
│   ├── package.json              # Node dependencies
│   └── vite.config.js            # Vite configuration
├── docs/                          # Documentation
│   ├── USER_GUIDE.md
│   ├── DEVELOPER_GUIDE.md
│   └── archive/                  # Archived docs
├── .gitignore                     # Git ignore rules
├── README.md                      # This file
├── start_all.bat                  # Start both servers
├── start_backend.bat              # Start backend only
├── start_frontend.bat             # Start frontend only
├── stop_all.bat                   # Stop all servers
└── cleanup_for_github.bat         # GitHub cleanup script
```

---

## ⚙️ Configuration

### Backend Configuration

Edit `backend/config.py` (copy from `config.template.py`):

```python
# AWS Configuration
AWS_REGION = "us-west-2"
AWS_ACCESS_KEY_ID = "YOUR_AWS_ACCESS_KEY"
AWS_SECRET_ACCESS_KEY = "YOUR_AWS_SECRET_KEY"

# Bedrock Model
BEDROCK_MODEL_ID = "anthropic.claude-3-5-sonnet-20241022-v2:0"
BEDROCK_REGION = "us-west-2"
BEDROCK_MODEL_CHAT = "anthropic.claude-3-5-sonnet-20241022-v2:0"

# Database
DATABASE_URL = "sqlite:///./storage/chartai.db"
```

### AWS Bedrock Setup

1. **Enable Bedrock Access:**
   - Go to AWS Console → Bedrock
   - Request model access for Claude 3.5 Sonnet
   - Wait for approval (usually instant)

2. **Create IAM User:**
   - Create user with Bedrock permissions
   - Generate access keys
   - Add to `config.py`

3. **Required Permissions:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel",
        "bedrock:InvokeModelWithResponseStream"
      ],
      "Resource": "*"
    }
  ]
}
```

### Frontend Configuration

Edit `frontend/vite.config.js` if needed:

```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:8001'
    }
  }
})
```

---

## 🆘 Troubleshooting

### Backend Issues

**Backend won't start:**
```bash
# Reinstall dependencies
pip install -r backend/requirements.txt

# Check Python version
python --version  # Should be 3.9+

# Check port availability
netstat -ano | findstr :8001
```

**Database errors:**
```bash
# Delete and recreate database
del backend\storage\chartai.db
# Restart backend - database will be recreated
```

**AWS Bedrock errors:**
- Verify credentials in `config.py`
- Check Bedrock model access in AWS Console
- Ensure IAM permissions are correct
- Check AWS region matches config

### Frontend Issues

**Frontend won't start:**
```bash
cd frontend
# Delete node_modules and reinstall
rmdir /s /q node_modules
npm install
npm run dev
```

**Build errors:**
```bash
# Clear cache
npm cache clean --force
# Reinstall
npm install
```

**API connection errors:**
- Verify backend is running on port 8001
- Check browser console for CORS errors
- Verify proxy configuration in `vite.config.js`

### Chart Issues

**Chart not generating:**
- Ensure at least one series group is added
- Check that items are selected
- Verify date range is valid
- Check browser console for errors

**Data not showing:**
- Verify data exists for selected date range
- Check item selection in series groups
- Look for filter conflicts
- Try regenerating chart

**Export not working:**
- Use Chrome/Edge for best compatibility
- Ensure chart is fully rendered
- Check browser console for errors
- Disable browser extensions

### AI Assistant Issues

**AI not responding:**
- Check AWS credentials in `config.py`
- Verify Bedrock access in AWS Console
- Check backend logs for errors
- Try simpler prompts

**Actions not applying:**
- Check browser console for errors
- Verify chart is in valid state
- Try regenerating chart
- Refresh page and retry

**Slow responses:**
- AWS Bedrock processing time varies
- Complex queries take longer
- Network latency may affect speed
- Try simpler, more specific prompts

---

## 🎯 Best Practices

### Data Preparation
- Use consistent date formats
- Ensure hierarchy has clear separators
- Remove special characters from item names
- Keep file size under 50MB for best performance

### Chart Design
- Limit to 5-7 series for readability
- Use contrasting colors
- Add clear axis labels with units
- Use floating legend for dense charts
- Add annotations for key insights

### AI Usage
- Be specific in your questions
- Provide context when needed
- Review AI suggestions before applying
- Use quick actions for common tasks
- Generate summaries after finalizing chart

### Performance
- Filter date ranges to reduce data points
- Use appropriate chart types for data size
- Clear browser cache if slow
- Close unused browser tabs

---

## 🤝 Contributing

### Development Setup

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and test thoroughly
4. Commit: `git commit -m 'Add amazing feature'`
5. Push: `git push origin feature/amazing-feature`
6. Open Pull Request

### Code Style

**Python:**
- Follow PEP 8
- Use type hints
- Add docstrings to functions
- Keep functions focused and small

**JavaScript/React:**
- Use functional components
- Follow React hooks best practices
- Use meaningful variable names
- Add comments for complex logic

### Testing

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

---

## 📄 License

Internal use only. Not for public distribution.

---

## 🙏 Acknowledgments

- **Apache ECharts** - Powerful visualization library
- **AWS Bedrock** - Claude 3.5 Sonnet LLM
- **FastAPI** - Modern Python web framework
- **React** - UI framework
- **Ant Design** - UI components

---

## 📞 Support

For issues, questions, or suggestions:
1. Check this README
2. Review troubleshooting section
3. Ask the AI Assistant in the app
4. Check backend logs: `backend/logs/`
5. Check browser console (F12)

---

## 🗺️ Roadmap

### Planned Features
- [ ] Real-time collaboration
- [ ] More chart types (scatter, heatmap)
- [ ] Advanced statistical analysis
- [ ] Custom color palette creator
- [ ] Chart templates library
- [ ] Data transformation tools
- [ ] Multi-language support
- [ ] Mobile responsive design
- [ ] PDF export with annotations
- [ ] Scheduled report generation

---

## 📊 Version History

### v1.0.0 (Current)
- ✅ Full-stack integration
- ✅ AI chat with auto-apply actions
- ✅ Two-stage executive summary system
- ✅ Floating legend and annotations
- ✅ Chart export with all elements
- ✅ Enhanced UI with color-coded sections
- ✅ Time period adjustment via AI
- ✅ Customizable annotation borders
- ✅ 3D navigation menu
- ✅ Ubuntu font integration

---

**Built with ❤️ for data visualization and AI-powered insights**
