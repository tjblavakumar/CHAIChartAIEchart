# Chart AI Assistant

Local Python/React web application for time-series data visualization with AI-powered insights.

## 🚀 Quick Start

### Start Everything (Recommended)
```bash
start_all.bat
```
**Note:** Automatically stops any running servers and starts fresh.

### Stop Everything
```bash
stop_all.bat
```

### Start Separately
```bash
# Terminal 1 - Backend
start_backend.bat

# Terminal 2 - Frontend  
start_frontend.bat
```

### Access
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8001/docs

## ✨ Key Features

### Data Management
- ✓ Excel/CSV upload with wide-to-long format conversion
- ✓ Automatic hierarchy detection (6-level support)
- ✓ Multiple date formats (YYYYMnn, YYYYQn, YYYY)
- ✓ 300K+ data points handling

### Chart Building
- ✓ Interactive chart builder with live preview
- ✓ Multiple chart types (line, bar, area, stacked)
- ✓ Date range selection and filtering
- ✓ Hierarchical item viewer
- ✓ Floating legend with drag positioning
- ✓ Draggable annotations with rich formatting
- ✓ Full chart export (PNG with all elements)

### AI Assistant
- ✓ Natural language queries
- ✓ Two-stage analysis (statistical + LLM)
- ✓ Executive summary generation
- ✓ Chart improvement suggestions
- ✓ Trend analysis and anomaly detection
- ✓ Auto-apply actions (change type, colors, annotations)

### Professional Features
- ✓ Saved charts gallery
- ✓ Color-coded UI sections
- ✓ Responsive design
- ✓ AWS Bedrock LLM integration

## 📁 Project Structure

```
ChartAIEchart/
├── backend/
│   ├── main.py              # FastAPI app
│   ├── config.py            # Configuration
│   ├── api/                 # API routes
│   │   ├── datasets.py
│   │   ├── charts.py
│   │   └── llm.py
│   ├── services/            # Business logic
│   │   ├── dataset_service.py
│   │   ├── chart_service.py
│   │   ├── chat_service.py
│   │   └── analysis_service.py
│   ├── models/              # Pydantic schemas
│   ├── db/                  # Database
│   └── storage/             # Uploaded files & SQLite DB
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── DatasetList.jsx
│   │   │   ├── DatasetDetail.jsx
│   │   │   ├── ChartBuilder.jsx
│   │   │   └── SavedCharts.jsx
│   │   ├── components/
│   │   │   └── FloatingChatbot.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── docs/                    # Documentation
│   ├── USER_GUIDE.md
│   └── DEVELOPER_GUIDE.md
└── README.md
```

## 📚 Documentation

- **[User Guide](docs/USER_GUIDE.md)** - How to use the application
- **[Developer Guide](docs/DEVELOPER_GUIDE.md)** - Technical architecture and setup

## 🔧 Tech Stack

**Backend:**
- FastAPI (Python web framework)
- SQLite (database)
- AWS Bedrock (LLM - Claude 3.5 Sonnet)
- Pandas, NumPy (data processing)

**Frontend:**
- React 18
- Apache ECharts (visualization)
- Ant Design (UI components)
- Axios (API client)

## 📝 Recent Updates

### Phase 3 Complete ✓
- Full-stack integration
- AI chat with auto-apply actions
- Two-stage executive summary system
- Floating legend and annotations
- Chart export with all elements
- Enhanced UI with color-coded sections

## 🆘 Quick Troubleshooting

**Backend won't start:**
```bash
pip install -r backend/requirements.txt
```

**Frontend won't start:**
```bash
cd frontend
npm install
npm start
```

**AI not responding:**
- Check AWS credentials in `backend/config.py`
- Verify Bedrock access in your AWS account

## 📄 License

Internal use only.
