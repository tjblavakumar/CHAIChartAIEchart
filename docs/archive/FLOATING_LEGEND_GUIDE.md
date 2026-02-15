# Floating Legend Feature

## Overview
Charts now support **floating legends** that appear as a prominent panel overlay on the chart, providing better space utilization and visual hierarchy.

## Benefits
- **Space Efficiency**: Legend doesn't consume chart layout space
- **Visual Prominence**: Blue border makes legend stand out
- **Professional Look**: Clean floating panel with shadow
- **Flexible Positioning**: Appears at top-right, doesn't interfere with data

## How to Use

### In Chart Builder
1. Go to **Chart Builder** for any dataset
2. Expand **"3. Legend Settings"** section
3. Check **"🎯 Floating Legend"** checkbox
4. Generate preview - legend appears as floating panel at top-right
5. Legend has prominent blue border for easy identification
6. Save chart - legend style is preserved

### In FRBSF Demo
1. Visit **FRBSF Template Demo** page
2. Check **"🎯 Enable Floating Legend"**
3. Legend becomes floating panel with blue border
4. Position returns to fixed when unchecked

## Visual Appearance

**Floating Legend Style:**
- White background with 95% opacity
- **Blue border (#1890ff)** - clearly indicates it's a floating element
- **Blue shadow glow** - highlights the legend panel
- Vertical orientation
- Fixed at top-right position
- Stands out from chart background

**Fixed Legend Style:**
- Integrated into chart layout
- Position: top, bottom, left, or right
- Horizontal or vertical based on position

## Technical Details

### ECharts Configuration
```javascript
legend: {
  right: 20,
  top: 60,
  orient: 'vertical',
  backgroundColor: 'rgba(255, 255, 255, 0.9)',
  borderColor: '#ccc',
  borderWidth: 1,
  padding: 10,
  borderRadius: 4,
  shadowBlur: 4,
  shadowColor: 'rgba(0, 0, 0, 0.2)'
}
```

### Drag Behavior
- ECharts legends are not natively draggable
- Floating legend provides fixed overlay positioning
- Use toolbox "Restore" button to reset chart view
- For custom positioning, adjust `right` and `top` values in code

## Use Cases

**Best for Floating Legend:**
- Charts where you want legend to stand out
- Dense charts where legend shouldn't take layout space
- Professional presentations
- Charts with many series items

**Best for Fixed Legend:**
- Simple charts with few series
- Standardized reports requiring consistent layout
- Print-ready charts with fixed formatting
- Charts embedded in documents

## Examples

### Enable Floating Legend
```javascript
const chartOptions = {
  floatingLegend: true,
  // ... other options
};
```

### Disable Floating Legend (Fixed Position)
```javascript
const chartOptions = {
  floatingLegend: false,
  legendPosition: 'bottom', // top, bottom, left, right
  // ... other options
};
```

## Tips
- Floating legend appears at top-right by default
- Blue border makes it easy to identify
- Use fixed legend for consistent multi-chart layouts
- Floating legends work great with zoom/pan features
- Legend doesn't consume grid space, maximizing data area

## Compatibility
- ✅ Chart Builder
- ✅ Saved Charts (position preserved)
- ✅ FRBSF Templates
- ✅ All chart types (line, bar, area, stacked)
- ✅ Export to image (legend position included)

## Future Enhancements
- Custom positioning controls (left/right/top/bottom values)
- Legend transparency slider
- Custom legend background colors
- Collapsible floating legend
- Multiple legend panels for grouped series
