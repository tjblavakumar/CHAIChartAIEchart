import boto3
import json
from config import BEDROCK_REGION, BEDROCK_MODEL_CHAT
from db.database import get_connection
from services.analysis_service import analyze_time_series

bedrock = boto3.client('bedrock-runtime', region_name=BEDROCK_REGION)

def chat_about_chart(dataset_id, chart_data, annotations, executive_summary, user_message, chat_history):
    """Interactive chat about chart with action suggestions"""
    
    # Get dataset context
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM datasets WHERE id = ?", (dataset_id,))
    dataset = dict(cursor.fetchone())
    
    # Get items info for data selection help
    cursor.execute("SELECT id, name, level, code FROM items WHERE dataset_id = ? ORDER BY level, line LIMIT 50", (dataset_id,))
    sample_items = [dict(row) for row in cursor.fetchall()]
    
    cursor.execute("SELECT COUNT(*) as count FROM items WHERE dataset_id = ?", (dataset_id,))
    item_count = cursor.fetchone()['count']
    
    conn.close()
    
    # STAGE 1: Statistical Analysis (if chart exists)
    statistical_insights = {}
    if chart_data:
        statistical_insights = analyze_time_series(chart_data)
    
    # Detect request type
    user_lower = user_message.lower()
    is_summary_request = any(kw in user_lower for kw in ['executive summary', 'summary', 'insights', 'key points', 'overview', 'update summary', 'add context', 'add information', 'enhance summary', 'improve summary'])
    is_help_request = any(kw in user_lower for kw in ['how to', 'help', 'tutorial', 'guide', 'explain', 'what is', 'how do'])
    is_data_selection = any(kw in user_lower for kw in ['select data', 'choose data', 'which indicator', 'what data', 'pick data'])
    is_chart_type = any(kw in user_lower for kw in ['chart type', 'visualization type', 'graph type', 'line or bar', 'best chart'])
    is_date_range_request = any(kw in user_lower for kw in ['time period', 'date range', 'change period', 'adjust period', 'show data from', 'filter by date', 'last year', 'last month', 'recent data', 'historical data', 'change time', 'update period'])
    
    # Build context for LLM based on request type
    if is_help_request:
        context = f"""You are a friendly Chart Builder tutorial assistant. Help users learn how to use the Chart Builder.

DATASET: {dataset['name']}
AVAILABLE ITEMS: {item_count} data indicators

Chart Builder Steps:
1. SERIES GROUPS - Select data indicators and group them
2. CHART SETTINGS - Set title, colors, date range
3. LEGEND SETTINGS - Position and style the legend
4. AXES SETTINGS - Label axes and configure grid
5. GENERATE PREVIEW - Click to see your chart
6. SAVE CHART - Save with executive summary

Provide clear, step-by-step guidance. Be encouraging and helpful.
"""
    elif is_date_range_request:
        # Get current date range from chart_data if available
        current_range = "Not set"
        if chart_data and chart_data.get('series'):
            try:
                first_series = chart_data['series'][0]
                if first_series.get('data'):
                    dates = [d[0] for d in first_series['data'] if isinstance(d, list) and len(d) > 0]
                    if dates:
                        current_range = f"{dates[0]} to {dates[-1]}"
            except:
                pass
        
        context = f"""You are a data visualization expert helping users adjust the time period for their chart.

DATASET: {dataset['name']}
CURRENT DATE RANGE: {current_range}

The user wants to change the time period. Analyze their request and provide the appropriate date range.

Common requests:
- "last year" → Set end to today, start to 1 year ago
- "last 5 years" → Set end to today, start to 5 years ago
- "2020 to 2023" → Set start to 2020-01-01, end to 2023-12-31
- "recent data" → Set to last 2 years
- "all data" → Use full available range

You MUST respond with an adjust_date_range action.

Example response:
I'll adjust the chart to show {user_lower}.

ACTIONS:
[{{"type": "adjust_date_range", "value": {{"start": "2020-01-01", "end": "2023-12-31"}}, "label": "Change to 2020-2023"}}]

Be specific about what date range you're setting.
"""
    elif is_data_selection:
        context = f"""You are a data visualization expert helping users select the right data indicators.

DATASET: {dataset['name']}
TOTAL INDICATORS: {item_count}

Sample indicators:
{json.dumps(sample_items[:20], indent=2)}

Help the user:
- Understand what data is available
- Choose relevant indicators for their analysis
- Suggest meaningful combinations
- Explain hierarchical relationships

Be specific and reference actual indicator names from the sample.
"""
    elif is_chart_type:
        context = f"""You are a data visualization expert helping choose the best chart type.

DATASET: {dataset['name']}
CURRENT CHART: {chart_data.get('series', [{}])[0].get('type', 'none') if chart_data else 'none'}

Available chart types:
- LINE: Best for trends over time, continuous data
- BAR: Best for comparisons, categorical data, discrete periods
- AREA: Best for showing magnitude and trends, cumulative data

Consider:
- Data characteristics (continuous vs discrete)
- Number of series (single vs multiple)
- Message to convey (trend, comparison, composition)
- Audience expectations

Provide specific recommendation with reasoning.
"""
    elif is_summary_request and statistical_insights:
        # STAGE 2: Enhanced prompt for executive summary with statistical context
        existing_summary_context = ""
        if executive_summary and executive_summary.strip():
            existing_summary_context = f"""
=== EXISTING SUMMARY ===
{executive_summary}

The user wants to update or enhance this summary. Preserve the good parts and add the requested information.
"""
        
        context = f"""You are a senior economist and data analyst. Generate a comprehensive executive summary from an economist's perspective.

DATASET: {dataset['name']}
CHART TYPE: {chart_data.get('series', [{}])[0].get('type', 'line') if chart_data.get('series') else 'unknown'}

=== STATISTICAL ANALYSIS (Stage 1) ===
{json.dumps(statistical_insights, indent=2)}
{existing_summary_context}

=== YOUR TASK ===
Create a comprehensive executive summary with this EXACT structure:

KEY FINDINGS:
• [2-3 most important findings with specific numbers]
• [Current state and magnitude]
• [Critical data points with context]

TRENDS:
• [Direction and momentum - use trend analysis]
• [Growth rates, acceleration/deceleration]
• [Comparison to historical patterns]

ANOMALIES & SHIFTS: (if detected)
• [Unusual patterns or outliers]
• [Structural breaks or regime changes]
• [Potential causes]

ECONOMIST'S VIEW:
• [What this means for policymakers/decision-makers]
• [Risks and opportunities]
• [Forward-looking considerations]
• [Policy implications or recommendations]

FORMATTING RULES:
- Use bullet points with • symbol
- Include specific numbers and percentages
- Use \\n for line breaks between sections
- Be concise but insightful (economist perspective)
- Avoid generic statements - be data-driven
- ALWAYS include "ECONOMIST'S VIEW:" section at the end
- Use section headers: KEY FINDINGS:, TRENDS:, ANOMALIES & SHIFTS:, ECONOMIST'S VIEW:

Example format:
KEY FINDINGS:\\n• PCE increased 3.2% YoY, showing persistent inflationary pressure above Fed target\\n• Core PCE (ex food/energy) rose 2.8%, indicating broad-based price increases\\n\\nTRENDS:\\n• Strong upward trajectory since Q2 2023, accelerating in recent months\\n• Growth rate volatility declined, suggesting stabilization at elevated levels\\n\\nANOMALIES & SHIFTS:\\n• Structural break detected in March 2024 - shift from 2.1% to 3.2% regime\\n• Anomaly in June 2024 (4.1%) likely driven by supply chain disruption\\n\\nECONOMIST'S VIEW:\\n• Sustained elevation may prompt Fed policy tightening in Q2 2025\\n• Consumer purchasing power erosion risk if wage growth lags inflation\\n• Monitor for demand destruction signals in discretionary spending\\n• Consider preemptive measures to anchor inflation expectations

=== CRITICAL: RESPONSE FORMAT ===
You MUST respond in this EXACT format:

1. First, write a brief 1-2 sentence introduction
2. Then write "ACTIONS:" on a new line
3. Then provide the JSON array with the update_summary action

Example:
I've analyzed the data and created a comprehensive executive summary with economist insights.

ACTIONS:
[{{"type": "update_summary", "value": "KEY FINDINGS:\\n• Point 1\\n• Point 2\\n\\nTRENDS:\\n• Trend 1\\n\\nECONOMIST'S VIEW:\\n• View 1\\n• View 2", "label": "Update Summary"}}]

DO NOT write a long analysis before ACTIONS:. Keep your intro brief (1-2 sentences max).
"""
    else:
        # Standard chat context
        context = f"""You are a data visualization expert. Help users improve their charts with specific, actionable suggestions.

DATASET: {dataset['name']}
CHART TYPE: {chart_data.get('series', [{}])[0].get('type', 'line') if chart_data.get('series') else 'unknown'}
SERIES COUNT: {len(chart_data.get('series', []))}

Provide a friendly response, then suggest 2-3 specific actions.
"""
    
    # Common action format instructions
    action_instructions = """
Response format:
[Your friendly explanation here - be conversational and helpful]

ACTIONS:
[{{"type": "change_chart_type", "value": "bar", "label": "Switch to Bar Chart"}}, {{"type": "update_summary", "value": "Line 1\\nLine 2\\nLine 3", "label": "Update Executive Summary"}}]

Action types:
- change_chart_type: "bar", "line", or "area"
- add_annotation: {{"text": "annotation text", "x": 300, "y": 150}} (x and y are pixel positions)
- update_summary: "Use \\n for line breaks. Format as bullet points with • symbol"
- change_colors: ["#1f77b4", "#ff7f0e"]
- adjust_date_range: {{"start": "2020-01-01", "end": "2024-12-31"}}

IMPORTANT:
1. Keep message conversational (no JSON)
2. Put ACTIONS: on new line
3. Actions must be valid JSON array
4. Each action needs: type, value, label
5. Label should be user-friendly (e.g., "Add COVID-19 Annotation")
6. For annotations: x should be 200-600, y should be 100-400 for visibility
7. For summaries: Use \\n for line breaks, format with bullet points (•)
"""
    
    context += action_instructions

    # Build conversation history
    messages = []
    for msg in chat_history[-5:]:
        messages.append({
            "role": msg['role'],
            "content": msg['content']
        })
    
    messages.append({
        "role": "user",
        "content": f"{context}\n\nUser: {user_message}"
    })
    
    # Call Bedrock
    try:
        print(f"\n=== STAGE 2: LLM CALL ===")
        print(f"Is summary request: {is_summary_request}")
        print(f"Has statistical insights: {bool(statistical_insights)}")
        
        response = bedrock.invoke_model(
            modelId=BEDROCK_MODEL_CHAT,
            body=json.dumps({
                "anthropic_version": "bedrock-2023-05-31",
                "max_tokens": 2000,
                "messages": messages
            })
        )
        
        result = json.loads(response['body'].read())
        assistant_message = result['content'][0]['text']
        
        print(f"\n=== RAW LLM RESPONSE ===")
        print(assistant_message)
        print(f"=== END RAW RESPONSE ===\n")
        
        # Parse response - split by "ACTIONS:"
        if "ACTIONS:" in assistant_message:
            parts = assistant_message.split("ACTIONS:", 1)
            user_message = parts[0].strip()
            actions_text = parts[1].strip()
            
            print(f"Actions text: {actions_text}")
            
            try:
                # Extract JSON array only - find first [ and last ]
                start_idx = actions_text.find('[')
                end_idx = actions_text.rfind(']')
                
                if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
                    json_text = actions_text[start_idx:end_idx+1]
                    print(f"Extracted JSON: {json_text}")
                    
                    # Parse JSON actions
                    actions = json.loads(json_text)
                    
                    # Validate actions have required fields
                    valid_actions = []
                    for action in actions:
                        if isinstance(action, dict) and 'type' in action and 'value' in action:
                            if 'label' not in action:
                                action['label'] = action['type'].replace('_', ' ').title()
                            valid_actions.append(action)
                    
                    print(f"Valid actions: {valid_actions}")
                    
                    return {
                        "message": user_message,
                        "actions": valid_actions
                    }
                else:
                    print("Could not find JSON array brackets")
                    return {
                        "message": user_message,
                        "actions": []
                    }
            except Exception as e:
                print(f"Failed to parse actions: {e}")
                return {
                    "message": user_message,
                    "actions": []
                }
        else:
            # No actions section - truncate long responses
            print(f"WARNING: No ACTIONS: found in response. Length: {len(assistant_message)}")
            
            # If response is too long (likely a summary without proper format), truncate it
            if len(assistant_message) > 500:
                truncated = assistant_message[:500] + "...\n\n⚠️ Response was too long. Please try asking again."
                return {
                    "message": truncated,
                    "actions": []
                }
            
            return {
                "message": assistant_message,
                "actions": []
            }
            
    except Exception as e:
        print(f"Bedrock error: {e}")
        import traceback
        traceback.print_exc()
        return {
            "message": f"I encountered an error. Please try again.",
            "actions": []
        }
