# FRBSF Chart Template Implementation

## Overview
Replicates the Federal Reserve Bank of San Francisco (FRBSF) CPI contribution chart style with stacked bars and line overlay.

## Chart Characteristics

### Chart Type
- **Stacked Bar Chart** with 4 components
- **Line Chart Overlay** for total CPI (optional)

### Color Scheme (from figure2-cpi-yoy-contributions.webp)
| Component | Color | Hex Code |
|-----------|-------|----------|
| Food & Energy | Light Blue | `#87CEEB` |
| Core Goods | Light Green | `#90EE90` |
| Core Services | Yellow/Gold | `#FFD700` |
| Shelter | Dark Blue | `#1E3A8A` |
| Total CPI Line | Black | `#000000` |

### Styling Features
- Professional, clean typography
- Subtle grid lines (#e8e8e8)
- Small bar width (max 30px)
- Legend at bottom with small font (11px)
- Axis labels in gray (#666)
- Interactive tooltips with formatted values

## Files Created

### 1. `frontend/src/services/frbsfTemplates.js`
Main template file with:
- `FRBSF_CHART_TEMPLATES` - Template configurations
- `createFRBSFStackedSeries()` - Helper for creating stacked bar + line series
- `createFRBSFCPIChart()` - Quick preset for 4-component CPI chart

### 2. `frontend/src/services/colorPalettes.js` (Updated)
Added new palette:
```javascript
frbsfCPI: {
  name: 'FRBSF CPI Contributions',
  colors: ['#87CEEB', '#90EE90', '#FFD700', '#1E3A8A', '#FF6B6B', '#9370DB']
}
```

### 3. `frontend/src/pages/FRBSFDemo.jsx`
Interactive demo page showing:
- Live chart preview with sample data
- Configurable chart settings
- Color palette reference
- Usage instructions
- Feature list

## Quick Start

### Access the Demo
1. Start your application: `start_all.bat`
2. Navigate to: http://localhost:3000/frbsf-demo
3. Explore the interactive demo with sample CPI data

### Use in Your Charts

#### Option 1: Quick Preset (Recommended)
```javascript
import { createFRBSFCPIChart } from '../services/frbsfTemplates';

const chartData = {
  dates: ['2020-01-01', '2020-02-01', ...],
  foodEnergy: [0.5, 0.3, ...],
  coreGoods: [0.2, 0.4, ...],
  coreServices: [1.2, 1.3, ...],
  shelter: [0.8, 0.9, ...],
  total: [2.7, 2.9, ...]  // Optional line overlay
};

const config = createFRBSFCPIChart(chartData, {
  title: 'CPI Year-over-Year Contributions',
  yAxisLabel: 'Percentage points',
  legendPosition: 'bottom'
});

<ReactECharts option={config} style={{ height: 500 }} />
```

#### Option 2: Custom Configuration
```javascript
import { FRBSF_CHART_TEMPLATES, createFRBSFStackedSeries } from '../services/frbsfTemplates';

const template = FRBSF_CHART_TEMPLATES.cpiContributions;

const stackedSeries = [
  { name: 'Food & Energy', data: [...], color: template.colors.foodEnergy },
  { name: 'Core Goods', data: [...], color: template.colors.coreGoods },
  { name: 'Core Services', data: [...], color: template.colors.coreServices },
  { name: 'Shelter', data: [...], color: template.colors.shelter }
];

const lineSeries = [
  { name: 'Total CPI', data: [...], color: template.colors.totalLine }
];

const series = createFRBSFStackedSeries(null, { stackedSeries, lineSeries });
const config = template.getConfig(series, { title: 'My Chart' });
```

#### Option 3: Use in ChartBuilder
In the ChartBuilder page, select the "FRBSF CPI Contributions" color palette from the dropdown.

## Integration with Existing ChartBuilder

The FRBSF color palette is now available in your ChartBuilder:
1. Go to Chart Builder for any dataset
2. Open "Chart Settings" section
3. Select "FRBSF CPI Contributions" from Color Palette dropdown
4. Create 4 series groups for your data components
5. Set chart types: bars for components, line for total

## Customization Options

All templates support these options:
- `title` - Chart title text
- `yAxisLabel` - Y-axis label
- `xAxisLabel` - X-axis label
- `showLegend` - Show/hide legend
- `legendPosition` - 'top', 'bottom', 'left', 'right'
- `backgroundColor` - Chart background color

## Data Format

Expected data structure:
```javascript
{
  dates: ['2020-01-01', '2020-02-01', ...],  // ISO date strings
  foodEnergy: [0.5, 0.3, ...],               // Numeric values
  coreGoods: [0.2, 0.4, ...],
  coreServices: [1.2, 1.3, ...],
  shelter: [0.8, 0.9, ...],
  total: [2.7, 2.9, ...]                     // Optional
}
```

## Next Steps

### To Refine Colors Further
If you need exact hex codes from the FRBSF images:
1. Use a color picker tool on the webp images
2. Update colors in `frbsfTemplates.js`
3. Changes will reflect immediately in the demo

### To Add More Templates
Add new templates to `FRBSF_CHART_TEMPLATES` object:
```javascript
export const FRBSF_CHART_TEMPLATES = {
  cpiContributions: { ... },
  newTemplate: {
    name: 'New Template',
    colors: { ... },
    getConfig: (seriesData, options) => { ... }
  }
};
```

## Testing

1. Visit http://localhost:3000/frbsf-demo
2. Verify colors match your reference images
3. Test interactivity (zoom, tooltips, legend)
4. Adjust settings in real-time
5. Export chart as image to compare

## Support

For questions or adjustments:
- Check the demo page for live examples
- Review `frbsfTemplates.js` for configuration details
- Modify colors in the template file as needed
