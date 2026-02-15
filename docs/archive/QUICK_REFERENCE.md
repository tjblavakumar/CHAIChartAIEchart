# Quick Reference: Two-Stage Executive Summary

## What Changed?

### 1. New Statistical Analysis Engine
**File:** `backend/services/analysis_service.py`

Calculates:
- Trends (upward/downward/stable)
- Volatility (low/moderate/high)
- Growth rates (period-over-period)
- Anomalies (z-score > 2.5)
- Key shifts (acceleration/deceleration points)

### 2. Enhanced Chat Service
**File:** `backend/services/chat_service.py`

Now includes:
- Stage 1: Statistical analysis of chart data
- Stage 2: LLM prompt with statistical context
- Economist perspective instructions
- Structured output format (KEY POINTS → TRENDS → ANOMALIES → IMPLICATIONS)

### 3. Updated Dependencies
**File:** `backend/requirements.txt`

Added: `numpy>=1.26.4` for statistical calculations

## How to Use

### Step 1: Restart Backend
```bash
# If backend is running, stop it (Ctrl+C) and restart:
start_backend.bat
```

### Step 2: In the UI Chat
Ask any of these:
- "Generate executive summary"
- "Give me insights"
- "Update executive summary"
- "What are the key trends?"
- "Analyze this data"

### Step 3: Review & Apply
- System analyzes your chart statistically
- Generates economist-perspective summary
- Shows "Update Executive Summary" button
- Click to apply to your chart

## Example Prompts

**Good prompts:**
- "Create an executive summary for this PCE data"
- "What are the key insights and trends?"
- "Give me an economist's perspective on this chart"
- "Analyze the data and highlight anomalies"

**What you'll get:**
- Quantitative metrics (percentages, growth rates)
- Trend analysis (direction, momentum)
- Anomaly detection (outliers, unusual patterns)
- Key shifts (inflection points, regime changes)
- Executive implications (risks, opportunities)

## Testing Without UI

Run the test script to see statistical analysis:
```bash
cd backend
python test_analysis.py
```

This shows what Stage 1 produces before LLM processing.

## Troubleshooting

**Issue:** Backend won't start
**Fix:** Install numpy: `pip install numpy`

**Issue:** Summary still generic
**Fix:** Make sure you're asking for "executive summary" or "insights" (triggers enhanced prompt)

**Issue:** No statistical data shown
**Fix:** Ensure chart has at least 3 data points per series

## Architecture Flow

```
User Request
    ↓
Chat Service (chat_service.py)
    ↓
Stage 1: Statistical Analysis (analysis_service.py)
    ├─ Trend calculation
    ├─ Volatility assessment
    ├─ Anomaly detection
    └─ Shift identification
    ↓
Stage 2: LLM Narrative (AWS Bedrock)
    ├─ Receives statistical insights
    ├─ Enhanced economist prompt
    └─ Generates structured summary
    ↓
Action: Update Executive Summary
    ↓
UI displays formatted summary
```

## Key Improvements

✓ **Data-driven** - Uses actual statistics, not generic statements
✓ **Quantitative** - Includes specific numbers and percentages
✓ **Analytical** - Detects anomalies and trend shifts
✓ **Executive-focused** - Implications for decision-makers
✓ **Structured** - Consistent format with clear sections

## Files to Review

1. `backend/services/analysis_service.py` - Statistical engine
2. `backend/services/chat_service.py` - Enhanced chat with two-stage logic
3. `backend/test_analysis.py` - Test script to see Stage 1 output
4. `EXECUTIVE_SUMMARY_SYSTEM.md` - Full documentation
