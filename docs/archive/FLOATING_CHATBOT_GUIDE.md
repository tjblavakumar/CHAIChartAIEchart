# Floating AI Chatbot Feature

## Overview
Interactive AI assistant that helps you improve charts, analyze data, and get insights through natural conversation.

## Access
- **Floating Button**: Bottom-right corner (🤖 icon)
- **Appears**: After generating chart preview
- **Click**: Opens chat sidebar
- **Close**: X button in header

## Quick Actions
Pre-built prompts for common tasks:

1. **💡 Improve Chart** - Get suggestions to enhance visualization
2. **📊 Suggest Chart Type** - Find best chart type for your data
3. **🔍 Explain Trends** - Analyze patterns and trends
4. **✨ Enhance Summary** - Improve executive summary
5. **🎨 Color Suggestions** - Get better color schemes
6. **📝 Add Insights** - Identify key points for annotations

## Capabilities

### What AI Can Do:
- **Change Chart Type** → Auto-applies bar/line/area
- **Add Annotations** → Creates text boxes at specific positions
- **Update Summary** → Replaces executive summary
- **Change Colors** → Applies new color scheme
- **Adjust Date Range** → Modifies start/end dates
- **Toggle Series** → Show/hide data series

### Context AI Sees:
- All dataset items
- Current chart configuration
- Your annotations
- Executive summary
- Chat history (last 5 messages)

## How to Use

### Example 1: Improve Chart
```
You: "This chart is hard to read. How can I improve it?"

AI: "I recommend changing to a stacked bar chart for better 
     comparison. Also, use a sequential color scheme."
     
[✓ Change to Bar Chart]
[✓ Apply Color Scheme]

→ Click buttons to auto-apply changes
```

### Example 2: Explain Trends
```
You: "Why did values spike in March?"

AI: "The March spike correlates with [analysis]. 
     I can add an annotation to highlight this."
     
[✓ Add Annotation: "Q1 Peak - Product Launch"]

→ Annotation automatically added to chart
```

### Example 3: Enhance Summary
```
You: "Make the summary more executive-friendly"

AI: "Here's a refined version focusing on key metrics 
     and business impact..."
     
[✓ Update Summary]

→ Executive summary replaced with new version
```

## Action Buttons

All AI suggestions include **action buttons**:
- **Green buttons** = Ready to apply
- **Click once** = Auto-applies immediately
- **No confirmation** = Changes happen instantly
- **Undo**: Regenerate chart to revert

## Chat Features

### Input
- **Type**: Free-form questions
- **Enter**: Send message
- **Shift+Enter**: New line
- **Max**: No character limit

### History
- **Session-only**: Cleared on page refresh
- **Context**: Last 5 messages remembered
- **Scroll**: Auto-scrolls to latest message

### Loading
- **"Thinking..."**: AI is processing
- **Disabled input**: While loading
- **Quick actions**: Disabled during processing

## Best Practices

### Effective Questions:
✅ "How can I make this chart more impactful?"
✅ "What's the best way to show this trend?"
✅ "Explain the pattern in Q3-Q4"
✅ "Suggest colors that match our brand"

### Less Effective:
❌ "Help" (too vague)
❌ "Fix it" (no context)
❌ "What do you think?" (too open)

### Tips:
- Be specific about what you want
- Reference specific time periods or series
- Ask for actionable suggestions
- Use quick actions for common tasks
- Review AI suggestions before applying

## Action Types

### 1. Change Chart Type
```json
{
  "type": "change_chart_type",
  "value": "bar",
  "label": "Change to Bar Chart"
}
```
**Effect**: Updates all series to new type

### 2. Add Annotation
```json
{
  "type": "add_annotation",
  "value": {
    "text": "Peak sales period",
    "x": 150,
    "y": 200
  },
  "label": "Add Annotation"
}
```
**Effect**: Creates draggable text box

### 3. Update Summary
```json
{
  "type": "update_summary",
  "value": "New summary text...",
  "label": "Update Summary"
}
```
**Effect**: Replaces executive summary

### 4. Change Colors
```json
{
  "type": "change_colors",
  "value": ["#ff0000", "#00ff00", "#0000ff"],
  "label": "Apply Color Scheme"
}
```
**Effect**: Updates series colors

### 5. Adjust Date Range
```json
{
  "type": "adjust_date_range",
  "value": {
    "start": "2024-01-01",
    "end": "2024-12-31"
  },
  "label": "Adjust Date Range"
}
```
**Effect**: Changes chart date filters

## Technical Details

### Backend
- **Model**: Claude 3.5 Sonnet (AWS Bedrock)
- **Endpoint**: `/llm/chat`
- **Context**: Full dataset + chart state
- **Response**: JSON with message + actions

### Frontend
- **Component**: FloatingChatbot.jsx
- **State**: Session-only (not persisted)
- **Auto-apply**: Immediate action execution
- **Position**: Fixed bottom-right

### API Call
```javascript
api.chatWithChart(
  datasetId,
  chartData,
  annotations,
  executiveSummary,
  message,
  chatHistory
)
```

## Limitations

- **Session-only**: Chat history cleared on refresh
- **Context limit**: Last 5 messages
- **No undo**: Changes applied immediately
- **Bedrock required**: Needs AWS credentials
- **Rate limits**: Subject to AWS Bedrock limits

## Troubleshooting

**Chat not opening:**
- Ensure chart is generated first
- Check floating button visibility
- Try refreshing page

**Actions not applying:**
- Check browser console for errors
- Verify chart is in valid state
- Try regenerating chart

**Slow responses:**
- AWS Bedrock processing time
- Network latency
- Complex queries take longer

**No action buttons:**
- AI provided text-only response
- Ask more specific question
- Use quick actions instead

## Future Enhancements

- [ ] Persistent chat history
- [ ] Multi-turn conversations with context
- [ ] Voice input/output
- [ ] Chart comparison suggestions
- [ ] Automated A/B testing
- [ ] Export chat transcript
- [ ] Share chat insights
- [ ] Custom quick actions
- [ ] Keyboard shortcuts
- [ ] Mobile-optimized interface

## Examples

### Scenario 1: Sales Dashboard
```
User: "Create a dashboard-style view"
AI: "I'll convert this to a bar chart with bold colors 
     and add key metric annotations."
[✓ Change to Bar Chart]
[✓ Apply Dashboard Colors]
[✓ Add KPI Annotations]
```

### Scenario 2: Executive Presentation
```
User: "Make this presentation-ready"
AI: "I'll enhance the summary, use professional colors, 
     and add context annotations."
[✓ Update Summary]
[✓ Apply Professional Colors]
[✓ Add Context Annotations]
```

### Scenario 3: Data Analysis
```
User: "What's causing the Q3 dip?"
AI: "The Q3 decline shows [analysis]. This correlates 
     with [external factor]. I can highlight this."
[✓ Add Annotation: "Q3 Market Correction"]
```

## Summary

The floating AI chatbot provides:
- ✅ Natural language interaction
- ✅ Contextual suggestions
- ✅ Auto-apply actions
- ✅ Quick action buttons
- ✅ Session-based chat history
- ✅ Full chart control

Use it to iteratively improve your charts through conversation!
