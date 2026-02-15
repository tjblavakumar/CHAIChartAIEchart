from fastapi import APIRouter, HTTPException
from models.schemas import LLMRequest
from services.llm_service import generate_sql_and_chart, execute_query
from services.chat_service import chat_about_chart

router = APIRouter(prefix="/llm", tags=["llm"])

@router.post("/query")
async def llm_query(request: LLMRequest):
    try:
        result = generate_sql_and_chart(request.dataset_id, request.query)
        data = execute_query(result['sql'])
        
        return {
            "sql": result['sql'],
            "chart_config": result['chart_config'],
            "summary": result['summary'],
            "data": data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/chat")
async def chat_with_chart(request: dict):
    """Interactive chat about chart data"""
    try:
        response = chat_about_chart(
            dataset_id=request.get('dataset_id'),
            chart_data=request.get('chart_data'),
            annotations=request.get('annotations', []),
            executive_summary=request.get('executive_summary', ''),
            user_message=request.get('message'),
            chat_history=request.get('chat_history', [])
        )
        
        return response
    except Exception as e:
        import traceback
        print(f"Error in chat: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))
