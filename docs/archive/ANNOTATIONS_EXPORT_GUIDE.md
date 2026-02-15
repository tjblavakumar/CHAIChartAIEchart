# Chart Annotations & Export Features

## Overview
Enhanced chart builder with draggable annotations and full-chart image export including all floating elements.

## Features

### 1. Draggable Annotations 📝
Add customizable text boxes anywhere on your chart to explain data points, scenarios, or insights.

**How to Use:**
1. Generate chart preview
2. Click **"+ Add Annotation"** button
3. Yellow annotation box appears on chart
4. **Drag** the box anywhere using the drag handle
5. **Click text** to edit
6. Use **toolbar** to format

**Formatting Options:**
- **Font Size** (8-32px) - Number input
- **Text Color** - Color picker
- **Background Color** - Color picker (default: light yellow)
- **Bold** - Toggle bold text
- **Italic** - Toggle italic text
- **Bullet Points** - Auto-add bullets to each line
- **Delete** - Remove annotation (× button)

**Toolbar:**
- Appears on hover
- Stays visible while editing
- Compact design with all formatting options
- Real-time preview

**Use Cases:**
- Highlight important data points
- Explain anomalies or trends
- Add context to specific periods
- Create presentation-ready charts
- Document insights directly on chart

### 2. Export Chart as Image 📥
Export complete chart including floating legend and annotations.

**How to Use:**
1. Generate chart with desired elements
2. Add annotations if needed
3. Position floating legend
4. Click **"📥 Export as Image"** button
5. High-quality PNG downloads automatically

**Export Features:**
- **Captures everything**: Chart, floating legend, annotations
- **High resolution**: 2x scale for crisp images
- **Preserves colors**: Exact background and styling
- **No cropping**: Full chart area included
- **Instant download**: No server processing needed

**Technical Details:**
- Uses html2canvas library
- 2x pixel ratio for retina displays
- Preserves transparency if background is transparent
- Filename: `{chart-name}.png`

## Visual Design

### Annotation Box Style:
- **Border**: 2px solid orange (#faad14)
- **Background**: Light yellow (#fffbe6) - customizable
- **Shadow**: Orange glow effect
- **Cursor**: Grab/grabbing on drag
- **Toolbar**: White background, compact layout
- **Drag Handle**: "⋮⋮ Drag to move" indicator

### Floating Legend Style:
- **Border**: 2px solid blue (#1890ff)
- **Background**: White with 95% opacity
- **Shadow**: Blue glow effect
- **Cursor**: Grab/grabbing on drag
- **Drag Handle**: "⋮⋮ Drag to move" indicator

## Workflow Example

**Creating Annotated Chart:**
1. Build chart with series groups
2. Generate preview
3. Enable floating legend
4. Drag legend to optimal position
5. Add annotation: "Peak sales in Q4"
6. Format annotation: Bold, larger font
7. Add second annotation: "Supply chain disruption"
8. Position annotations near relevant data
9. Export as image
10. Use in presentation or report

## Tips & Best Practices

**Annotations:**
- Use contrasting colors for visibility
- Keep text concise (2-3 lines max)
- Position near relevant data points
- Use bullets for multiple points
- Bold important keywords
- Match annotation color to series color for clarity

**Export:**
- Position all elements before exporting
- Use light backgrounds for better print quality
- Test export before finalizing layout
- Export at final size (no scaling after)
- Save multiple versions with different annotations

**Layout:**
- Place legend where it doesn't block data
- Position annotations in empty chart areas
- Use consistent formatting across annotations
- Align annotations for professional look
- Leave margins around chart edges

## Keyboard Shortcuts
- **Click text**: Start editing
- **Click outside**: Stop editing
- **Drag handle**: Move annotation
- **Hover**: Show toolbar

## Browser Compatibility
- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ⚠️ Export requires modern browser with canvas support

## Limitations
- Annotations not saved with chart (session only)
- Export resolution fixed at 2x
- Maximum 400px annotation width
- Toolbar requires hover (not touch-friendly)

## Future Enhancements
- Save annotations with chart config
- Arrow annotations pointing to data
- Shape annotations (circles, rectangles)
- Annotation templates
- Collaborative annotations
- Export to PDF
- Custom export resolution
- Annotation layers (z-index control)
- Annotation groups
- Copy/paste annotations

## Troubleshooting

**Export not working:**
- Check browser console for errors
- Ensure chart is fully rendered
- Try disabling browser extensions
- Use Chrome/Edge for best compatibility

**Annotations disappear:**
- Annotations are session-only (not saved)
- Refresh loses all annotations
- Export before closing browser

**Toolbar not showing:**
- Hover over annotation box
- Check if annotation is selected
- Try clicking annotation first

**Can't drag annotation:**
- Don't drag from toolbar area
- Use drag handle at top
- Avoid dragging from text area

## Examples

**Sales Report:**
```
Annotation 1: "Record Q4 sales - $2.5M"
Position: Top-right near peak
Format: Bold, 16px, dark blue

Annotation 2: "New product launch impact"
Position: Mid-chart near spike
Format: Italic, 14px, green
```

**Financial Analysis:**
```
Annotation 1: "• Market correction
• Reduced spending
• Recovery began Q3"
Position: Bottom-left
Format: Bullets, 12px, red background
```

## API Integration (Future)
```javascript
// Save annotations with chart
const chartConfig = {
  ...chartData,
  annotations: annotations.map(ann => ({
    text: ann.text,
    position: ann.position,
    formatting: ann.formatting
  }))
};
```

## Summary
- ✅ Draggable annotations with rich formatting
- ✅ Full chart export including all elements
- ✅ Professional presentation-ready output
- ✅ Intuitive drag-and-drop interface
- ✅ Real-time formatting preview
