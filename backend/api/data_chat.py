"""
Data Chat API
Handles chatbot interactions for data preparation and cleaning
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from services.data_quality_service import analyze_data_quality, get_data_preview
from services.data_cleaning_service import preview_transformation, apply_transformation, get_transformation_history

router = APIRouter(prefix="/datasets", tags=["data-chat"])


class DataChatRequest(BaseModel):
    message: str
    chat_history: Optional[List[dict]] = []


class DataChatResponse(BaseModel):
    message: str
    actions: Optional[List[dict]] = []
    data: Optional[dict] = None


@router.get("/{dataset_id}/quality")
async def get_data_quality(dataset_id: int):
    """Get data quality analysis for a dataset"""
    try:
        analysis = analyze_data_quality(dataset_id)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{dataset_id}/preview")
async def get_dataset_preview(dataset_id: int, page: int = 1, page_size: int = 50):
    """Get paginated data preview"""
    try:
        preview = get_data_preview(dataset_id, page, page_size)
        return preview
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{dataset_id}/chat")
async def chat_with_data(dataset_id: int, request: DataChatRequest):
    """Chat with data assistant"""
    try:
        message = request.message.lower()
        
        # Detect intent and provide appropriate response
        if any(kw in message for kw in ["preview", "show data", "view data"]):
            preview = get_data_preview(dataset_id, page=1, page_size=10)
            return DataChatResponse(
                message=f"Here's a preview of your data. Showing {len(preview['data'])} of {preview['pagination']['total']} rows.",
                data=preview,
                actions=[
                    {"type": "show_full_preview", "label": "View All Data"}
                ]
            )
        
        elif any(kw in message for kw in ["quality", "issues", "check", "problems"]):
            analysis = analyze_data_quality(dataset_id)
            
            if analysis['issues']:
                issue_summary = "\n".join([f"• {issue['message']}" for issue in analysis['issues']])
                actions = []
                
                for issue in analysis['issues']:
                    if issue['action'] == 'remove_missing':
                        actions.append({
                            "type": "remove_missing",
                            "label": "Remove Missing Values",
                            "description": f"Remove {issue['count']} rows with missing values"
                        })
                    elif issue['action'] == 'remove_duplicates':
                        actions.append({
                            "type": "remove_duplicates",
                            "label": "Remove Duplicates",
                            "description": f"Remove {issue['count']} duplicate rows"
                        })
                
                return DataChatResponse(
                    message=f"Data Quality Score: {analysis['quality_score']}/100\n\nIssues found:\n{issue_summary}",
                    data=analysis,
                    actions=actions + [{"type": "switch_tab", "value": "quality", "label": "📋 View Quality Issues Tab"}]
                )
            else:
                return DataChatResponse(
                    message=f"Great! Your data quality score is {analysis['quality_score']}/100. No major issues found.",
                    data=analysis
                )
        
        elif any(kw in message for kw in ["missing", "null", "empty"]):
            analysis = analyze_data_quality(dataset_id)
            missing_issue = next((i for i in analysis['issues'] if i['type'] == 'missing_values'), None)
            
            if missing_issue:
                return DataChatResponse(
                    message=f"Found {missing_issue['count']} missing values in your dataset. Would you like to remove them or fill them?",
                    actions=[
                        {"type": "remove_missing", "label": "Remove Rows with Missing Values"},
                        {"type": "fill_forward", "label": "Fill Missing Values (Forward Fill)"}
                    ]
                )
            else:
                return DataChatResponse(
                    message="No missing values found in your dataset!"
                )
        
        elif any(kw in message for kw in ["duplicate", "duplicates"]):
            analysis = analyze_data_quality(dataset_id)
            dup_issue = next((i for i in analysis['issues'] if i['type'] == 'duplicates'), None)
            
            if dup_issue:
                return DataChatResponse(
                    message=f"Found {dup_issue['count']} duplicate rows. Would you like to remove them?",
                    actions=[
                        {"type": "remove_duplicates", "label": "Remove Duplicate Rows"}
                    ]
                )
            else:
                return DataChatResponse(
                    message="No duplicate rows found in your dataset!"
                )
        
        elif any(kw in message for kw in ["outlier", "outliers", "anomaly", "anomalies"]):
            return DataChatResponse(
                message="""**What are outliers?**

Outliers are data points that are significantly different from other observations. They are detected using statistical methods (IQR method with 3x threshold).

**Why do they occur?**
• Data entry errors
• Measurement errors
• Natural variation in data
• Rare events or exceptional cases

**Should you remove them?**
• Review them first in the Quality Issues tab
• Remove only if they are errors
• Keep them if they represent real events

Outliers with severity 'low' are usually safe to keep.""",
                actions=[
                    {"type": "switch_tab", "value": "quality", "label": "View Quality Issues Tab"}
                ]
            )
        
        elif any(kw in message for kw in ["explain", "what is", "why", "how"]):
            # General explanation handler
            if "quality score" in message:
                return DataChatResponse(
                    message="""**Data Quality Score (0-100)**

Calculated based on:
• Missing values (-30 points max)
• Duplicate rows (-20 points max)  
• Outliers (-10 points max)

Score > 90: Excellent
Score 70-90: Good
Score < 70: Needs attention"""
                )
            elif "missing" in message or "null" in message:
                return DataChatResponse(
                    message="""**Missing Values**

Missing values are empty cells in your dataset.

**Options:**
1. Remove rows with missing values
2. Fill forward (use previous value)
3. Fill with mean/median
4. Leave as-is if intentional

Click 'Check Quality' to see how many you have."""
                )
            else:
                return DataChatResponse(
                    message="""I can explain:
• 'What are outliers?'
• 'What is quality score?'
• 'What are missing values?'

Or ask me to check your data quality!""")
        
        elif any(kw in message for kw in ["statistics", "stats", "summary"]):
            analysis = analyze_data_quality(dataset_id)
            stats = analysis['statistics']
            
            stats_message = f"""Dataset Statistics:
• Total Rows: {stats['total_rows']:,}
• Total Items: {stats['total_items']}
• Date Range: {stats['date_range']['min']} to {stats['date_range']['max']}
• Completeness: {stats['completeness']:.1f}%

Value Statistics:
• Min: {stats['value_stats']['min']:.2f}
• Max: {stats['value_stats']['max']:.2f}
• Mean: {stats['value_stats']['mean']:.2f}
• Median: {stats['value_stats']['median']:.2f}"""
            
            return DataChatResponse(
                message=stats_message,
                data=stats
            )
        
        elif any(kw in message for kw in ["help", "what can you do", "commands"]):
            return DataChatResponse(
                message="""I can help you with:

📊 Data Preview: "Show me the data" or "Preview data"
🔍 Quality Check: "Check for issues" or "Analyze quality"
🧹 Clean Data: "Remove missing values" or "Clean duplicates"
📈 Statistics: "Show statistics" or "Data summary"
🔄 Transform: "Calculate growth rate" or "Add moving average"

What would you like to do?""",
                actions=[
                    {"type": "preview", "label": "📊 Preview Data"},
                    {"type": "check_quality", "label": "🔍 Check Quality"},
                    {"type": "show_stats", "label": "📈 Show Statistics"}
                ]
            )
        
        else:
            return DataChatResponse(
                message="I'm not sure what you're asking. Try:\n• 'Show preview'\n• 'Check quality'\n• 'Show statistics'\n• 'Help' for more options"
            )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{dataset_id}/transform/preview")
async def preview_data_transformation(dataset_id: int, action: str, params: dict = None):
    """Preview transformation before applying"""
    try:
        result = preview_transformation(dataset_id, action, params)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{dataset_id}/transform/apply")
async def apply_data_transformation(dataset_id: int, action: str, params: dict = None):
    """Apply transformation with backup"""
    try:
        result = apply_transformation(dataset_id, action, params)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{dataset_id}/transform/history")
async def get_transform_history(dataset_id: int):
    """Get transformation history"""
    try:
        history = get_transformation_history(dataset_id)
        return {"history": history}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
