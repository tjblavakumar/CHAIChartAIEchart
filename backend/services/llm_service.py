import boto3
import json
import re
from config import BEDROCK_REGION, BEDROCK_MODEL_SQL, BEDROCK_MODEL_SUMMARY
from db.database import get_connection

bedrock = boto3.client('bedrock-runtime', region_name=BEDROCK_REGION)

FORBIDDEN_KEYWORDS = ['INSERT', 'UPDATE', 'DELETE', 'DROP', 'CREATE', 'ALTER', 'PRAGMA', 'ATTACH', 'DETACH']

def validate_sql(sql):
    """Ensure SQL is safe (SELECT only)"""
    sql_upper = sql.upper()
    for keyword in FORBIDDEN_KEYWORDS:
        if keyword in sql_upper:
            raise ValueError(f"Forbidden SQL keyword: {keyword}")
    if not sql_upper.strip().startswith('SELECT'):
        raise ValueError("Only SELECT queries allowed")
    return True

def get_dataset_context(dataset_id):
    """Get schema and sample data for LLM context"""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM datasets WHERE id = ?", (dataset_id,))
    dataset = dict(cursor.fetchone())
    
    cursor.execute("SELECT id, name, level, code FROM items WHERE dataset_id = ? LIMIT 20", (dataset_id,))
    items = [dict(row) for row in cursor.fetchall()]
    
    cursor.execute("SELECT MIN(date) as min_date, MAX(date) as max_date FROM data_points WHERE item_id IN (SELECT id FROM items WHERE dataset_id = ?)", (dataset_id,))
    date_range = dict(cursor.fetchone())
    
    conn.close()
    
    return {
        "dataset": dataset,
        "sample_items": items,
        "date_range": date_range
    }

def generate_sql_and_chart(dataset_id, user_query):
    """Use Bedrock to generate SQL and chart config"""
    context = get_dataset_context(dataset_id)
    
    prompt = f"""You are a SQL and data visualization expert. Given this dataset context:

Dataset: {context['dataset']['name']}
Date range: {context['date_range']['min_date']} to {context['date_range']['max_date']}
Sample items (id, name, level, code):
{json.dumps(context['sample_items'], indent=2)}

Schema:
- items: id, dataset_id, line, name, parent_id, level, code
- data_points: id, item_id, date (ISO format), value

User query: "{user_query}"

Generate:
1. A safe SELECT query (join items and data_points, filter by dataset_id={dataset_id})
2. An ECharts option object for visualization
3. A brief summary

Respond in JSON:
{{
  "sql": "SELECT ...",
  "chart_config": {{"title": {{"text": "..."}}, "xAxis": ..., "yAxis": ..., "series": [...]}},
  "summary": "..."
}}"""

    response = bedrock.invoke_model(
        modelId=BEDROCK_MODEL_SQL,
        body=json.dumps({
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 2000,
            "messages": [{"role": "user", "content": prompt}]
        })
    )
    
    result = json.loads(response['body'].read())
    content = result['content'][0]['text']
    
    # Extract JSON from response
    json_match = re.search(r'\{.*\}', content, re.DOTALL)
    if json_match:
        parsed = json.loads(json_match.group())
        validate_sql(parsed['sql'])
        return parsed
    
    raise ValueError("Failed to parse LLM response")

def execute_query(sql):
    """Execute validated SQL query"""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(sql)
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]
