# User Guide - Chart AI Assistant

Complete guide for using the Chart AI Assistant application.

## Table of Contents
1. [Getting Started](#getting-started)
2. [Building Charts](#building-charts)
3. [AI Assistant](#ai-assistant)
4. [Advanced Features](#advanced-features)
5. [Tips & Best Practices](#tips--best-practices)
6. [Troubleshooting](#troubleshooting)

---

## Getting Started

### Uploading Data

1. Navigate to **Datasets** page
2. Click **Upload Dataset**
3. Select Excel or CSV file
4. System automatically:
   - Detects hierarchy (up to 6 levels)
   - Converts wide format to long format
   - Parses dates (YYYYMnn, YYYYQn, YYYY)
   - Creates SQLite database

### Navigating the UI

**Navigation Bar:**
- 📁 **Datasets** - Upload and manage data
- 💾 **Saved Charts** - View saved visualizations
- 🎨 **FRBSF Template** - Demo templates

**Color-Coded Sections:**
- 📊 **Light Blue** - Series/Data selection
- ⚙️ **Soft Blue** - Chart settings
- 🏷️ **Orange** - Legend settings
- 📈 **Green** - Axes settings

---

## Building Charts

### Step 1: Select Data (Series Groups)

**Add Series Group:**
1. Click **+ Add Series Group**
2. Select items from hierarchical tree
3. Choose chart type (line, bar, area)
4. Pick color
5. Optional: Set axis (left/right)

**Tips:**
- Use search to find items quickly
- Expand/collapse hierarchy levels
- Multiple series groups for comparison
- Different chart types in same visualization

### Step 2: Configure Chart Settings

**Basic Settings:**
- **Chart Title** - Main heading
- **Chart Type** - Default for all series
- **Stacked** - Stack bars/areas
- **Show Grid** - Background grid lines
- **Enable Zoom** - Pan and zoom controls
- **Show Toolbox** - Save, restore, data view

**Date Range:**
- **Start Date** - Filter from date
- **End Date** - Filter to date
- Leave blank for full range

### Step 3: Legend Settings

**Fixed Legend:**
- Position: top, bottom, left, right
- Integrated into chart layout

**Floating Legend:**
- Check **🎯 Floating Legend**
- Appears as overlay panel
- Blue border for prominence
- Doesn't consume chart space
- Best for dense charts

### Step 4: Axes Settings

**Left Y-Axis:**
- Label text
- Min/max values (auto if blank)

**Right Y-Axis:**
- Enable for dual-axis charts
- Separate scale for different units

**X-Axis:**
- Label text
- Automatic date formatting

### Step 5: Generate & Save

1. Click **Generate Chart Preview**
2. Review visualization
3. Make adjustments
4. Click **Save Chart**
5. Enter name and description
6. Access from **Saved Charts**

---

## AI Assistant

### Accessing the Assistant

**Floating Button:**
- 👨💼 Avatar icon (80x80px)
- Bottom-right corner
- Animated pulse effect
- Always visible (even without chart)

**Click to open chat panel**

### Quick Actions

Pre-built prompts for common tasks:

1. **📊 Select Data** - Data selection guidance
2. **📈 Chart Type** - Chart type recommendations
3. **🎨 Customize** - Styling tips
4. **❓ How to Use** - Tutorial and help
5. **💡 Improve Chart** - Enhancement suggestions
6. **✨ Enhance Summary** - Executive summary generation

### Chat Capabilities

**What AI Can Do:**
- Change chart type → Auto-applies
- Add annotations → Creates text boxes
- Update summary → Replaces executive text
- Change colors → Applies new scheme
- Adjust date range → Modifies filters
- Toggle series → Show/hide data

**Context AI Sees:**
- All dataset items
- Current chart configuration
- Your annotations
- Executive summary
- Chat history (last 5 messages)

### Executive Summary Generation

**Two-Stage Analysis:**

**Stage 1: Statistical Analysis**
- Trend calculation (upward/downward/stable)
- Volatility assessment (low/moderate/high)
- Growth rates (period-over-period)
- Anomaly detection (z-score > 2.5)
- Key shifts (acceleration/deceleration)

**Stage 2: LLM Narrative**
- Economist perspective
- Quantitative metrics
- Structured format:
  - KEY POINTS
  - TRENDS
  - ANOMALIES & SHIFTS
  - IMPLICATIONS

**How to Use:**
1. Generate chart preview
2. Ask AI: "Generate executive summary"
3. Review AI analysis
4. Click **Update Executive Summary** button
5. Summary appears on chart

**Example Prompts:**
- "Create an executive summary"
- "Give me key insights and trends"
- "Analyze this data from an economist's perspective"
- "What are the anomalies and implications?"

### Effective Questions

**Good Prompts:**
- ✅ "How can I make this chart more impactful?"
- ✅ "What's the best way to show this trend?"
- ✅ "Explain the pattern in Q3-Q4"
- ✅ "Suggest colors that match our brand"
- ✅ "Help me choose which indicators to visualize"

**Less Effective:**
- ❌ "Help" (too vague)
- ❌ "Fix it" (no context)
- ❌ "What do you think?" (too open)

### Action Buttons

All AI suggestions include **action buttons**:
- **Green buttons** = Ready to apply
- **Click once** = Auto-applies immediately
- **No confirmation** = Changes happen instantly
- **Undo**: Regenerate chart to revert

---

## Advanced Features

### Floating Legend

**Benefits:**
- Space efficiency - doesn't consume layout
- Visual prominence - blue border stands out
- Professional look - clean floating panel
- Flexible positioning - top-right overlay

**How to Enable:**
1. Expand **Legend Settings**
2. Check **🎯 Floating Legend**
3. Generate preview
4. Legend appears with blue border

**When to Use:**
- Dense charts with many series
- Professional presentations
- Charts where legend shouldn't take space
- Visualizations with zoom/pan features

### Draggable Annotations

**Add Annotations:**
1. Generate chart preview
2. Click **+ Add Annotation**
3. Yellow box appears on chart
4. Drag using handle (⋮⋮ Drag to move)
5. Click text to edit
6. Use toolbar to format

**Formatting Options:**
- **Font Size** (8-32px)
- **Text Color** - Color picker
- **Background Color** - Default: light yellow
- **Bold** - Toggle bold text
- **Italic** - Toggle italic text
- **Bullet Points** - Auto-add bullets
- **Delete** - Remove annotation (× button)

**Toolbar:**
- Appears on hover
- Stays visible while editing
- Compact design
- Real-time preview

**Use Cases:**
- Highlight important data points
- Explain anomalies or trends
- Add context to specific periods
- Create presentation-ready charts
- Document insights directly on chart

**Tips:**
- Use contrasting colors for visibility
- Keep text concise (2-3 lines max)
- Position near relevant data points
- Use bullets for multiple points
- Bold important keywords
- Match annotation color to series color

### Export Chart as Image

**How to Export:**
1. Generate chart with desired elements
2. Add annotations if needed
3. Position floating legend
4. Click **📥 Export as Image**
5. High-quality PNG downloads automatically

**Export Features:**
- Captures everything: chart, legend, annotations
- High resolution: 2x scale for crisp images
- Preserves colors: exact styling
- No cropping: full chart area
- Instant download: no server processing
- Filename: `{chart-name}.png`

**Best Practices:**
- Position all elements before exporting
- Use light backgrounds for print quality
- Test export before finalizing layout
- Export at final size (no scaling after)
- Save multiple versions with different annotations

---

## Tips & Best Practices

### Data Selection
- Start with key indicators
- Group related series together
- Use different colors for contrast
- Limit to 5-7 series for readability
- Use right axis for different scales

### Chart Types

**Line Charts:**
- Best for: Trends over time
- Use when: Showing continuous data
- Avoid when: Too many series (>7)

**Bar Charts:**
- Best for: Comparisons across categories
- Use when: Discrete time periods
- Avoid when: Too many data points

**Area Charts:**
- Best for: Part-to-whole relationships
- Use when: Showing cumulative totals
- Avoid when: Series overlap heavily

**Stacked Charts:**
- Best for: Composition over time
- Use when: Total matters as much as parts
- Avoid when: Comparing individual series

### Color Schemes
- Use consistent colors across charts
- High contrast for accessibility
- Limit to 5-7 distinct colors
- Use color to highlight key series
- Consider colorblind-friendly palettes

### Layout
- Clear, descriptive titles
- Labeled axes with units
- Legend positioned for easy reference
- Grid lines for precise reading
- White space for clean look

### Annotations
- Place in empty chart areas
- Align for professional look
- Use consistent formatting
- Leave margins around edges
- Don't block important data

### Executive Summaries
- Focus on key insights
- Include specific numbers
- Highlight anomalies
- Explain implications
- Keep concise (3-5 bullet points per section)

---

## Troubleshooting

### Data Upload Issues

**File not uploading:**
- Check file format (Excel .xlsx or CSV)
- Ensure file has date column
- Verify data is in wide format
- Check file size (<50MB recommended)

**Hierarchy not detected:**
- Ensure item names have consistent separators
- Check for special characters
- Verify column structure

**Dates not parsing:**
- Use supported formats: YYYYMnn, YYYYQn, YYYY
- Check for consistent date format
- Remove extra spaces or characters

### Chart Building Issues

**Chart not generating:**
- Ensure at least one series group added
- Check that items are selected
- Verify date range is valid
- Try refreshing the page

**Series not showing:**
- Check if data exists for date range
- Verify item selection
- Look for filter conflicts
- Check axis assignment

**Colors not applying:**
- Ensure color is selected in series group
- Try regenerating chart
- Check browser console for errors

### AI Assistant Issues

**Chat not opening:**
- Ensure chart is generated first
- Check floating button visibility
- Try refreshing page
- Verify backend is running

**AI not responding:**
- Check AWS credentials configured
- Verify Bedrock access
- Check network connection
- Look at backend logs

**Actions not applying:**
- Check browser console for errors
- Verify chart is in valid state
- Try regenerating chart
- Refresh page and retry

**Slow responses:**
- AWS Bedrock processing time
- Network latency
- Complex queries take longer
- Try simpler prompts

### Export Issues

**Export not working:**
- Check browser console for errors
- Ensure chart is fully rendered
- Try disabling browser extensions
- Use Chrome/Edge for best compatibility

**Annotations disappear:**
- Annotations are session-only (not saved)
- Refresh loses all annotations
- Export before closing browser

**Image quality poor:**
- Export uses 2x resolution
- Check source chart quality
- Ensure proper browser zoom (100%)

### General Issues

**Page not loading:**
- Check backend is running (port 8001)
- Check frontend is running (port 3000)
- Verify no port conflicts
- Check browser console

**Slow performance:**
- Large datasets may take time
- Try filtering date range
- Reduce number of series
- Clear browser cache

**Changes not saving:**
- Ensure "Save Chart" clicked
- Check for error messages
- Verify backend connection
- Try again after refresh

---

## Keyboard Shortcuts

- **Enter** - Send chat message
- **Shift+Enter** - New line in chat
- **Click text** - Edit annotation
- **Click outside** - Stop editing
- **Drag handle** - Move annotation/legend

---

## Browser Compatibility

- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ⚠️ Export requires modern browser with canvas support

---

## Getting Help

**In-App:**
- Click AI Assistant button
- Ask "How do I use this?"
- Use quick action buttons

**Documentation:**
- This User Guide
- Developer Guide (for technical details)

**Support:**
- Check backend logs: `backend/logs/`
- Check browser console (F12)
- Review error messages

---

## Workflow Examples

### Example 1: Sales Dashboard
1. Upload sales data
2. Select revenue, units, profit series
3. Use bar chart for comparison
4. Add floating legend
5. Annotate peak periods
6. Ask AI: "Generate executive summary"
7. Export as image for presentation

### Example 2: Economic Analysis
1. Upload economic indicators
2. Select PCE, Core PCE, GDP series
3. Use line chart for trends
4. Set date range to last 5 years
5. Ask AI: "Analyze trends and anomalies"
6. Add annotations for key events
7. Update executive summary
8. Save chart for future reference

### Example 3: Financial Report
1. Upload financial data
2. Select multiple metrics
3. Use stacked area chart
4. Enable dual axis for percentages
5. Add annotations for quarters
6. Ask AI: "Suggest improvements"
7. Apply color scheme
8. Export for report

---

**Need more help?** Ask the AI Assistant or check the [Developer Guide](DEVELOPER_GUIDE.md) for technical details.
