import { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { createFRBSFCPIChart, FRBSF_CHART_TEMPLATES } from '../services/frbsfTemplates';

export default function FRBSFDemo() {
  // Sample data mimicking FRBSF CPI contributions
  const sampleData = {
    dates: [
      '2020-01-01', '2020-04-01', '2020-07-01', '2020-10-01',
      '2021-01-01', '2021-04-01', '2021-07-01', '2021-10-01',
      '2022-01-01', '2022-04-01', '2022-07-01', '2022-10-01',
      '2023-01-01', '2023-04-01', '2023-07-01', '2023-10-01'
    ],
    foodEnergy: [0.3, -0.5, 0.2, 0.4, 0.6, 0.8, 1.2, 1.5, 2.1, 1.8, 1.2, 0.8, 0.5, 0.3, 0.2, 0.1],
    coreGoods: [0.2, 0.1, 0.3, 0.4, 0.5, 0.7, 0.9, 1.1, 1.3, 1.2, 0.9, 0.6, 0.4, 0.3, 0.2, 0.1],
    coreServices: [1.8, 1.7, 1.6, 1.7, 1.8, 2.0, 2.2, 2.4, 2.6, 2.8, 3.0, 3.2, 3.1, 2.9, 2.7, 2.5],
    shelter: [0.9, 0.9, 1.0, 1.1, 1.2, 1.3, 1.5, 1.7, 2.0, 2.2, 2.4, 2.5, 2.4, 2.3, 2.2, 2.1],
    total: [3.2, 2.2, 3.1, 3.6, 4.1, 4.8, 5.8, 6.7, 8.0, 8.0, 7.5, 7.1, 6.4, 5.8, 5.3, 4.8]
  };

  const [chartOptions, setChartOptions] = useState({
    title: 'CPI Year-over-Year Contributions',
    yAxisLabel: 'Percentage points',
    showLegend: true,
    legendPosition: 'bottom',
    backgroundColor: '#ffffff',
    floatingLegend: false
  });

  const chartConfig = createFRBSFCPIChart(sampleData, chartOptions);

  return (
    <div className="container">
      <div className="card">
        <h1>FRBSF Chart Template Demo</h1>
        <p style={{ color: '#666', marginTop: 10 }}>
          Replicating Federal Reserve Bank of San Francisco CPI contribution chart style
        </p>
      </div>

      {/* Chart Configuration */}
      <div className="card">
        <h3>Chart Settings</h3>
        <div style={{ marginBottom: 15, padding: 10, background: '#f0f7ff', borderRadius: 4, border: '1px solid #91d5ff' }}>
          <label style={{ fontSize: 13, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={chartOptions.floatingLegend}
              onChange={e => setChartOptions({ ...chartOptions, floatingLegend: e.target.checked })}
            />
            🎯 Enable Floating Draggable Legend
          </label>
          <p style={{ fontSize: 11, color: '#666', margin: '5px 0 0 24px' }}>
            {chartOptions.floatingLegend ? '✓ Legend can be dragged anywhere on the chart' : 'Legend will be fixed at the selected position'}
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 15 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 'bold', display: 'block', marginBottom: 5 }}>
              Chart Title
            </label>
            <input
              className="input"
              value={chartOptions.title}
              onChange={e => setChartOptions({ ...chartOptions, title: e.target.value })}
            />
          </div>
          
          <div>
            <label style={{ fontSize: 13, fontWeight: 'bold', display: 'block', marginBottom: 5 }}>
              Y-Axis Label
            </label>
            <input
              className="input"
              value={chartOptions.yAxisLabel}
              onChange={e => setChartOptions({ ...chartOptions, yAxisLabel: e.target.value })}
            />
          </div>
          
          {!chartOptions.floatingLegend && (
            <div>
              <label style={{ fontSize: 13, fontWeight: 'bold', display: 'block', marginBottom: 5 }}>
                Legend Position
              </label>
              <select
                className="input"
                value={chartOptions.legendPosition}
                onChange={e => setChartOptions({ ...chartOptions, legendPosition: e.target.value })}
              >
                <option value="top">Top</option>
                <option value="bottom">Bottom</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </div>
          )}
          
          <div>
            <label style={{ fontSize: 13, fontWeight: 'bold', display: 'block', marginBottom: 5 }}>
              Background Color
            </label>
            <input
              type="color"
              value={chartOptions.backgroundColor}
              onChange={e => setChartOptions({ ...chartOptions, backgroundColor: e.target.value })}
              style={{ width: '100%', height: 38, cursor: 'pointer' }}
            />
          </div>
        </div>
      </div>

      {/* Color Palette Reference */}
      <div className="card">
        <h3>FRBSF Color Palette</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
          {Object.entries(FRBSF_CHART_TEMPLATES.cpiContributions.colors).map(([name, color]) => (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 30,
                height: 30,
                backgroundColor: color,
                border: '1px solid #ddd',
                borderRadius: 4
              }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 'bold', textTransform: 'capitalize' }}>
                  {name.replace(/([A-Z])/g, ' $1').trim()}
                </div>
                <div style={{ fontSize: 10, color: '#999' }}>{color}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chart Preview */}
      <div className="card">
        <h3>Chart Preview</h3>
        <ReactECharts 
          option={chartConfig} 
          style={{ height: 500, width: '100%' }}
          opts={{ renderer: 'canvas' }}
        />
      </div>

      {/* Usage Instructions */}
      <div className="card">
        <h3>How to Use This Template</h3>
        <div style={{ fontSize: 14, lineHeight: 1.8, color: '#555' }}>
          <p><strong>1. Import the template:</strong></p>
          <pre style={{ background: '#f5f5f5', padding: 15, borderRadius: 4, overflow: 'auto' }}>
{`import { createFRBSFCPIChart } from '../services/frbsfTemplates';`}
          </pre>

          <p><strong>2. Prepare your data:</strong></p>
          <pre style={{ background: '#f5f5f5', padding: 15, borderRadius: 4, overflow: 'auto' }}>
{`const chartData = {
  dates: ['2020-01-01', '2020-02-01', ...],
  foodEnergy: [0.5, 0.3, ...],
  coreGoods: [0.2, 0.4, ...],
  coreServices: [1.2, 1.3, ...],
  shelter: [0.8, 0.9, ...],
  total: [2.7, 2.9, ...]  // Optional
};`}
          </pre>

          <p><strong>3. Generate the chart config:</strong></p>
          <pre style={{ background: '#f5f5f5', padding: 15, borderRadius: 4, overflow: 'auto' }}>
{`const config = createFRBSFCPIChart(chartData, {
  title: 'CPI Year-over-Year Contributions',
  yAxisLabel: 'Percentage points',
  legendPosition: 'bottom'
});`}
          </pre>

          <p><strong>4. Render with ECharts:</strong></p>
          <pre style={{ background: '#f5f5f5', padding: 15, borderRadius: 4, overflow: 'auto' }}>
{`<ReactECharts option={config} style={{ height: 500 }} />`}
          </pre>
        </div>
      </div>

      {/* Features */}
      <div className="card">
        <h3>Template Features</h3>
        <ul style={{ fontSize: 14, lineHeight: 2, color: '#555' }}>
          <li>✓ Stacked bar chart with 4 components (Food & Energy, Core Goods, Core Services, Shelter)</li>
          <li>✓ Optional line overlay for total CPI</li>
          <li>✓ FRBSF-authentic color scheme (light blue, green, yellow, dark blue)</li>
          <li>✓ Professional typography and spacing</li>
          <li>✓ Responsive legend positioning</li>
          <li>✓ Interactive tooltips with formatted values</li>
          <li>✓ Built-in zoom and save image tools</li>
          <li>✓ Clean grid lines and axis styling</li>
        </ul>
      </div>
    </div>
  );
}
