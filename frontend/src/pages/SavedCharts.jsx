import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import { api } from '../services/api';
import DraggableLegend from '../components/DraggableLegend';
import DraggableAnnotation from '../components/DraggableAnnotation';
import html2canvas from 'html2canvas';

export default function SavedCharts() {
  const [charts, setCharts] = useState([]);
  const [selectedChart, setSelectedChart] = useState(null);
  const [chartConfig, setChartConfig] = useState(null);
  const chartContainerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadCharts();
  }, []);

  const loadCharts = async () => {
    const res = await api.getCharts();
    setCharts(res.data);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this chart?')) return;
    await api.deleteChart(id);
    setSelectedChart(null);
    await loadCharts();
  };

  const viewChart = async (id) => {
    const res = await api.getChart(id);
    setSelectedChart(res.data);
    
    // Parse config - handle both old format (just chartData) and new format (full config)
    try {
      const parsed = JSON.parse(res.data.config_json);
      if (parsed.chartData) {
        // New format with legend and annotations
        setChartConfig(parsed);
      } else {
        // Old format - just chart data
        setChartConfig({
          chartData: parsed,
          legendSettings: { show: true, floating: false, position: 'bottom', fontSize: 12 },
          legendItems: [],
          annotations: []
        });
      }
    } catch (err) {
      console.error('Error parsing chart config:', err);
    }
  };

  const exportChartAsImage = async () => {
    if (!chartContainerRef.current) return;
    
    try {
      const canvas = await html2canvas(chartContainerRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false
      });
      
      const link = document.createElement('a');
      link.download = `${selectedChart.name || 'chart'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export chart');
    }
  };

  const toggleLegendItem = (name) => {
    setChartConfig(prev => ({
      ...prev,
      legendItems: prev.legendItems.map(item => 
        item.name === name ? { ...item, visible: !item.visible } : item
      )
    }));
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Saved Charts</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20 }}>
        <div>
          {charts.map(chart => (
            <div 
              key={chart.id} 
              className="card" 
              style={{ 
                cursor: 'pointer',
                border: selectedChart?.id === chart.id ? '3px solid var(--frbsf-teal)' : '1px solid var(--frbsf-border)',
                background: selectedChart?.id === chart.id ? '#E6F7FF' : 'white',
                transition: 'all 0.2s ease'
              }} 
              onClick={() => viewChart(chart.id)}
            >
              <h4>{chart.name}</h4>
              <p style={{ fontSize: 12, color: '#666' }}>{chart.description}</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <button 
                  className="btn btn-primary"
                  style={{ fontSize: 12, padding: '5px 10px' }}
                  onClick={(e) => { e.stopPropagation(); navigate(`/chart-builder/${chart.dataset_id}?chartId=${chart.id}`); }}
                >
                  Edit
                </button>
                <button 
                  className="btn btn-danger" 
                  style={{ fontSize: 12, padding: '5px 10px' }}
                  onClick={(e) => { e.stopPropagation(); handleDelete(chart.id); }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
          {charts.length === 0 && <div className="card">No saved charts</div>}
        </div>

        <div className="card">
          {selectedChart && chartConfig ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                <h2>{selectedChart.name}</h2>
                <button 
                  className="btn btn-primary" 
                  onClick={exportChartAsImage}
                  style={{ background: '#52c41a', borderColor: '#52c41a', fontSize: 13, padding: '8px 16px' }}
                >
                  📥 Export as Image
                </button>
              </div>
              <p>{selectedChart.description}</p>
              
              <div ref={chartContainerRef} style={{ position: 'relative', background: chartConfig.chartData.backgroundColor || '#ffffff' }}>
                <ReactECharts option={chartConfig.chartData} style={{ height: 500 }} />
                
                {chartConfig.legendSettings?.show && chartConfig.legendSettings?.floating && chartConfig.legendItems?.length > 0 && (
                  <DraggableLegend 
                    items={chartConfig.legendItems} 
                    onToggle={toggleLegendItem}
                    position={{ x: 20, y: 60 }}
                    fontSize={chartConfig.legendSettings.fontSize}
                  />
                )}
                
                {chartConfig.annotations?.map(ann => (
                  <DraggableAnnotation
                    key={ann.id}
                    id={ann.id}
                    initialText={ann.text}
                    initialPosition={ann.position}
                    onUpdate={() => {}}
                    onDelete={() => {}}
                  />
                ))}
              </div>
              
              {selectedChart.executive_summary && (
                <div style={{ marginTop: 20, padding: 15, background: '#f9f9f9', borderRadius: 4 }}>
                  <h3 style={{ marginBottom: 10 }}>Executive Summary</h3>
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                    {selectedChart.executive_summary}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p>Select a chart to view</p>
          )}
        </div>
      </div>
    </div>
  );
}
