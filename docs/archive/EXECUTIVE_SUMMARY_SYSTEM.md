# Two-Stage Executive Summary System

## Overview
Implemented a sophisticated two-stage analysis system that generates executive summaries from an economist's perspective with quantitative insights.

## Architecture

### Stage 1: Statistical Analysis (Python)
**File:** `backend/services/analysis_service.py`

Performs quantitative analysis on chart data:

1. **Trend Analysis**
   - Linear regression slope calculation
   - Trend classification (strong_upward, moderate_upward, stable, moderate_downward, strong_downward)
   - Percentage change from start to end

2. **Volatility Assessment**
   - Coefficient of variation (CV)
   - Classification: low (<5%), moderate (5-15%), high (>15%)

3. **Growth Rate Calculation**
   - Period-over-period growth rates
   - Average growth rate across time series

4. **Anomaly Detection**
   - Z-score analysis (flags values >2.5 standard deviations)
   - Identifies outliers with deviation percentages

5. **Key Shift Detection**
   - Sliding window slope comparison
   - Identifies acceleration/deceleration points
   - Returns top 3 most significant shifts

### Stage 2: LLM Narrative Generation (AWS Bedrock)
**File:** `backend/services/chat_service.py`

Enhanced prompt that:
- Receives statistical insights from Stage 1
- Generates executive summary with economist perspective
- Structures output in 4 sections:
  1. **KEY POINTS** - Most important findings with numbers
  2. **TRENDS** - Direction, momentum, growth rates
  3. **ANOMALIES & SHIFTS** - Unusual patterns, structural breaks
  4. **IMPLICATIONS** - Decision-maker insights, risks, opportunities

## Example Output

### Stage 1 (Statistical):
```json
{
  "name": "Personal Consumption Expenditure",
  "mean": 3.2,
  "std": 0.75,
  "trend": "strong_upward",
  "volatility": "high",
  "latest_value": 3.4,
  "change_from_start": 61.9,
  "avg_growth_rate": 2.95
}
```

### Stage 2 (LLM Narrative):
```
• PCE increased 61.9% from baseline, showing persistent inflationary pressure
• Core PCE rose 47.4%, indicating broad-based price increases

TRENDS:
• Strong upward trajectory with 2.95% average growth rate
• High volatility (CV: 23.4%) suggests unstable pricing environment

KEY SHIFTS:
• Deceleration detected in Q3 2022 - shift from acceleration to stabilization
• Recent uptick in Q4 2024 warrants monitoring

IMPLICATIONS:
• Sustained elevation may prompt Fed policy tightening
• Consumer purchasing power erosion risk if wage growth lags
• Monitor for demand destruction signals in discretionary spending
```

## How It Works

1. **User asks for executive summary** in chat
2. **System detects** summary request keywords
3. **Stage 1 runs** statistical analysis on chart data
4. **Stage 2 receives** statistical insights + enhanced prompt
5. **LLM generates** economist-perspective narrative
6. **Action returned** to update executive summary in UI

## Key Features

✓ Data-driven insights (not generic statements)
✓ Quantitative metrics (percentages, growth rates, z-scores)
✓ Anomaly detection (statistical outliers)
✓ Trend shift identification (inflection points)
✓ Executive perspective (implications for decision-makers)
✓ Structured format (bullet points with \n line breaks)

## Testing

Run the test script to see Stage 1 output:
```bash
cd backend
python test_analysis.py
```

## Dependencies

- **numpy** - Statistical calculations
- **pandas** - Already installed (used by analysis_service)
- **boto3** - AWS Bedrock LLM calls

## Files Modified/Created

1. ✓ `backend/services/analysis_service.py` - NEW (Stage 1)
2. ✓ `backend/services/chat_service.py` - ENHANCED (Stage 2)
3. ✓ `backend/requirements.txt` - UPDATED (added numpy)
4. ✓ `backend/test_analysis.py` - NEW (testing)

## Next Steps

To use the enhanced executive summary:

1. **Restart backend** (if running):
   ```bash
   # Stop current backend (Ctrl+C)
   start_backend.bat
   ```

2. **In the UI chat**, ask:
   - "Generate executive summary"
   - "Give me key insights"
   - "Update executive summary"
   - "What are the main trends?"

3. **The system will**:
   - Analyze your chart data statistically
   - Generate economist-perspective insights
   - Provide "Update Executive Summary" action button
   - Click to apply the summary to your chart

## Benefits Over Previous Approach

| Before | After |
|--------|-------|
| Generic statements | Data-driven insights |
| No quantitative metrics | Specific percentages, growth rates |
| No anomaly detection | Statistical outlier identification |
| No trend analysis | Slope calculation, shift detection |
| Simple prompt | Two-stage analysis pipeline |
| "PCE is increasing" | "PCE rose 61.9% with 2.95% avg growth, deceleration in Q3 2022" |
