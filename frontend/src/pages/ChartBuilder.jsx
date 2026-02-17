import { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import { api } from '../services/api';
import { COLOR_PALETTES, getColorFromPalette } from '../services/colorPalettes';
import DraggableLegend from '../components/DraggableLegend';
import DraggableAnnotation from '../components/DraggableAnnotation';
import FloatingChatbot from '../components/FloatingChatbot';
import VerticalLineAnnotation from '../components/VerticalLineAnnotation';
import html2canvas from 'html2canvas';

export default function ChartBuilder() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [dataset, setDataset] = useState(null);
  const [items, setItems] = useState([]);
  const [dateRange, setDateRange] = useState({ min: '', max: '' });
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [chartData, setChartData] = useState(null);
  const [legendItems, setLegendItems] = useState([]);
  const [annotations, setAnnotations] = useState([]);
  const [verticalLineAnnotations, setVerticalLineAnnotations] = useState([]);
  const chartContainerRef = useRef(null);
  
  // Chatbot state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  
  // Executive Summary
  const [executiveSummary, setExecutiveSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const summaryRef = useRef(null);
  
  // Collapsible sections
  const [openSections, setOpenSections] = useState({
    series: true,
    chart: false,
    legend: false,
    axes: false
  });
  
  // Series groups
  const [seriesGroups, setSeriesGroups] = useState([
    { name: 'Series 1', item_ids: [], aggregation: 'none', color: '', chartType: 'line', searchTerm: '', levelFilter: 'all' }
  ]);
  
  // Chart settings
  const [chartSettings, setChartSettings] = useState({
    name: '',
    title: '',
    titleFontSize: 18,
    backgroundColor: '#ffffff',
    lineWidth: 2,
    colorPalette: 'frbsf'
  });
  
  // Legend settings
  const [legendSettings, setLegendSettings] = useState({
    position: 'bottom',
    fontSize: 12,
    show: true,
    floating: false
  });
  
  // Axes settings
  const [axesSettings, setAxesSettings] = useState({
    xLabel: '',
    yLabel: '',
    fontSize: 12,
    showGrid: true
  });

  useEffect(() => {
    loadData();
    loadPreferences();
    
    // Load saved chart if chartId is provided
    const chartId = searchParams.get('chartId');
    if (chartId) {
      loadSavedChart(chartId);
    }
  }, [id]);

  // Auto-preview from Chart Cloner
  useEffect(() => {
    if (dataset && items.length > 0 && searchParams.get('autoPreview') === 'true') {
      const chartType = searchParams.get('chartType') || 'line';
      const colorsParam = searchParams.get('colors');
      
      // Auto-select first item if single series
      if (items.length === 1 || (items.length > 0 && seriesGroups[0].item_ids.length === 0)) {
        const updated = [...seriesGroups];
        updated[0].item_ids = [items[0].id];
        updated[0].chartType = chartType;
        
        // Apply color mapping if provided
        if (colorsParam) {
          try {
            const colorMapping = JSON.parse(colorsParam);
            updated[0].color = colorMapping[items[0].id] || '';
          } catch (e) {
            console.error('Failed to parse colors:', e);
          }
        }
        
        setSeriesGroups(updated);
        
        // Auto-generate preview after a short delay
        setTimeout(() => {
          loadChartData();
        }, 500);
      }
    }
  }, [dataset, items, searchParams]);

  const loadSavedChart = async (chartId) => {
    try {
      const res = await api.getChart(chartId);
      const chart = res.data;
      
      // Parse config
      const parsed = JSON.parse(chart.config_json);
      const config = parsed.chartData ? parsed : { chartData: parsed, legendSettings: {}, legendItems: [], annotations: [] };
      
      // Set chart data and settings
      setChartData(config.chartData);
      setLegendItems(config.legendItems || []);
      setAnnotations(config.annotations || []);
      setVerticalLineAnnotations(config.verticalLineAnnotations || []);
      setExecutiveSummary(chart.executive_summary || '');
      
      // Extract settings from chart data
      if (config.chartData) {
        setChartSettings(prev => ({
          ...prev,
          name: chart.name,
          title: config.chartData.title?.text || '',
          titleFontSize: config.chartData.title?.textStyle?.fontSize || 18,
          backgroundColor: config.chartData.backgroundColor || '#ffffff',
          lineWidth: config.chartData.series?.[0]?.lineStyle?.width || 2
        }));
        
        if (config.legendSettings) {
          setLegendSettings(config.legendSettings);
        }
        
        if (config.chartData.xAxis) {
          setAxesSettings(prev => ({
            ...prev,
            xLabel: config.chartData.xAxis.name || '',
            yLabel: config.chartData.yAxis?.name || '',
            fontSize: config.chartData.xAxis.nameTextStyle?.fontSize || 12,
            showGrid: config.chartData.grid?.show !== false
          }));
        }
      }
    } catch (err) {
      console.error('Failed to load saved chart:', err);
    }
  };

  const loadData = async () => {
    const [dsRes, itemsRes, rangeRes] = await Promise.all([
      api.getDataset(id),
      api.getItems(id),
      api.getDateRange(id)
    ]);
    setDataset(dsRes.data);
    setItems(itemsRes.data);
    setDateRange(rangeRes.data);
    setStartDate(rangeRes.data.min_date);
    setEndDate(rangeRes.data.max_date);
  };

  const loadPreferences = async () => {
    try {
      const res = await api.getPreferences();
      if (res.data) {
        setChartSettings(prev => ({
          ...prev,
          titleFontSize: res.data.title_font_size || 18,
          backgroundColor: res.data.background_color || '#ffffff',
          lineWidth: res.data.line_width || 2,
          colorPalette: res.data.color_palette || 'frbsf'
        }));
        setLegendSettings({
          position: res.data.legend_position || 'bottom',
          fontSize: res.data.legend_font_size || 12,
          show: true,
          floating: false
        });
        setAxesSettings(prev => ({
          ...prev,
          fontSize: res.data.axis_font_size || 12,
          showGrid: res.data.show_grid !== undefined ? res.data.show_grid : true
        }));
      }
    } catch (err) {
      console.log('Using default preferences');
    }
  };

  const savePreferences = async () => {
    await api.savePreferences({
      color_palette: chartSettings.colorPalette,
      legend_position: legendSettings.position,
      legend_font_size: legendSettings.fontSize,
      title_font_size: chartSettings.titleFontSize,
      axis_font_size: axesSettings.fontSize,
      line_width: chartSettings.lineWidth,
      background_color: chartSettings.backgroundColor,
      show_grid: axesSettings.showGrid
    });
    alert('Preferences saved as default!');
  };

  const toggleSection = (section) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const addGroup = () => {
    setSeriesGroups([...seriesGroups, { 
      name: `Series ${seriesGroups.length + 1}`, 
      item_ids: [], 
      aggregation: 'none',
      color: '',
      chartType: 'line',
      searchTerm: '',
      levelFilter: 'all'
    }]);
  };

  const removeGroup = (index) => {
    setSeriesGroups(seriesGroups.filter((_, i) => i !== index));
  };

  const updateGroup = (index, field, value) => {
    const updated = [...seriesGroups];
    updated[index][field] = value;
    setSeriesGroups(updated);
  };

  const toggleItemInGroup = (groupIndex, itemId) => {
    const updated = [...seriesGroups];
    const itemIds = updated[groupIndex].item_ids;
    if (itemIds.includes(itemId)) {
      updated[groupIndex].item_ids = itemIds.filter(id => id !== itemId);
    } else {
      updated[groupIndex].item_ids = [...itemIds, itemId];
    }
    setSeriesGroups(updated);
  };

  const clearGroupSelection = (groupIndex) => {
    const updated = [...seriesGroups];
    updated[groupIndex].item_ids = [];
    setSeriesGroups(updated);
  };

  const getFilteredItems = (group) => {
    let filtered = items;
    
    // Filter by search term
    if (group.searchTerm) {
      const search = group.searchTerm.toLowerCase();
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(search) || 
        (item.code && item.code.toLowerCase().includes(search))
      );
    }
    
    // Filter by level
    if (group.levelFilter !== 'all') {
      filtered = filtered.filter(item => item.level === parseInt(group.levelFilter));
    }
    
    return filtered;
  };

  const loadChartData = async () => {
    const validGroups = seriesGroups.filter(g => g.item_ids.length > 0);
    if (validGroups.length === 0) return;

    const res = await api.getGroupedChartData(id, validGroups, startDate, endDate);
    
    // Check if any series uses horizontal bar
    const hasHorizontalBar = validGroups.some(g => g.chartType === 'horizontalBar');
    
    // Check for mixed chart types with horizontal bar
    if (hasHorizontalBar) {
      const hasMixedTypes = validGroups.some(g => g.chartType !== 'horizontalBar');
      if (hasMixedTypes) {
        alert('⚠️ Horizontal bars cannot be mixed with other chart types. Please use only horizontal bars or remove them.');
        return;
      }
    }
    
    const series = res.data.series.map((s, idx) => {
      const group = validGroups[idx] || validGroups[0];
      const color = group.color || getColorFromPalette(chartSettings.colorPalette, idx);
      const seriesType = group.chartType || 'line';
      
      // For horizontal bars, limit to last 60 data points and extract dates
      let seriesData = s.data;
      let categories = [];
      
      if (seriesType === 'horizontalBar') {
        // Limit to last 60 points
        if (seriesData.length > 60) {
          seriesData = seriesData.slice(-60);
        }
        // Extract dates for category axis and values only
        categories = seriesData.map(d => d[0]);
        seriesData = seriesData.map(d => d[1]);
      }
      
      const seriesConfig = {
        name: s.name,
        type: seriesType === 'area' ? 'line' : (seriesType === 'horizontalBar' ? 'bar' : seriesType),
        data: seriesData,
        lineStyle: seriesType === 'line' || seriesType === 'area' ? { width: chartSettings.lineWidth, color } : undefined,
        itemStyle: { color },
        areaStyle: seriesType === 'area' ? {} : undefined
      };
      
      if (seriesType === 'bar' || seriesType === 'horizontalBar') {
        seriesConfig.stack = 'total';
      }
      
      return { config: seriesConfig, categories };
    });

    // Extract categories from first horizontal bar series
    const categories = hasHorizontalBar && series[0].categories.length > 0 ? series[0].categories : [];
    const seriesConfigs = series.map(s => s.config);

    const legendItemsData = seriesConfigs.map(s => ({
      name: s.name,
      color: s.itemStyle.color,
      visible: true
    }));
    setLegendItems(legendItemsData);

    const legendConfig = legendSettings.show && !legendSettings.floating ? {
      [legendSettings.position]: legendSettings.position === 'left' || legendSettings.position === 'right' ? '5%' : 10,
      orient: legendSettings.position === 'left' || legendSettings.position === 'right' ? 'vertical' : 'horizontal',
      textStyle: { fontSize: legendSettings.fontSize }
    } : { show: false };

    // Add vertical line annotations to series
    const markLineData = verticalLineAnnotations
      .filter(ann => ann.date)
      .map(ann => ({
        xAxis: ann.date,
        label: {
          show: true,
          formatter: ann.label || '',
          position: 'end',
          fontSize: 11,
          color: ann.color || '#ff4d4f'
        },
        lineStyle: {
          color: ann.color || '#ff4d4f',
          type: ann.lineStyle || 'solid',
          width: 2
        }
      }));

    // Add markLine to first series if we have annotations
    if (markLineData.length > 0 && seriesConfigs.length > 0) {
      seriesConfigs[0].markLine = {
        symbol: 'none',
        data: markLineData
      };
    }

    const titleConfig = {
      text: chartSettings.title,
      textStyle: { fontSize: chartSettings.titleFontSize }
    };

    setChartData({
      title: titleConfig,
      tooltip: { trigger: 'axis' },
      legend: legendConfig,
      backgroundColor: chartSettings.backgroundColor,
      xAxis: hasHorizontalBar ? { 
        type: 'value',
        name: axesSettings.yLabel,
        nameTextStyle: { fontSize: axesSettings.fontSize },
        axisLabel: { fontSize: axesSettings.fontSize }
      } : { 
        type: 'time',
        name: axesSettings.xLabel,
        nameTextStyle: { fontSize: axesSettings.fontSize },
        axisLabel: { fontSize: axesSettings.fontSize }
      },
      yAxis: hasHorizontalBar ? { 
        type: 'category',
        data: categories,
        name: axesSettings.xLabel,
        nameTextStyle: { fontSize: axesSettings.fontSize },
        axisLabel: { fontSize: axesSettings.fontSize - 1 },
        inverse: true
      } : { 
        type: 'value',
        name: axesSettings.yLabel,
        nameTextStyle: { fontSize: axesSettings.fontSize },
        axisLabel: { fontSize: axesSettings.fontSize }
      },
      grid: { 
        show: axesSettings.showGrid,
        left: hasHorizontalBar ? 120 : 60,
        right: 40,
        top: 80,
        bottom: 60
      },
      series: seriesConfigs,
      toolbox: {
        feature: {
          dataZoom: {},
          saveAsImage: {},
          restore: {}
        },
        right: 20,
        top: 10
      },
      dataZoom: [{ type: 'inside' }]
    });
  };

  const saveChart = async () => {
    if (!chartData || !chartSettings.name) {
      alert('Please enter chart name and generate preview first');
      return;
    }
    
    // Include legend settings and annotations in the saved config
    const fullConfig = {
      chartData: chartData,
      legendSettings: legendSettings,
      legendItems: legendItems,
      annotations: annotations,
      verticalLineAnnotations: verticalLineAnnotations
    };
    
    await api.createChart({
      dataset_id: parseInt(id),
      name: chartSettings.name,
      description: `${seriesGroups.length} series groups`,
      config_json: JSON.stringify(fullConfig),
      executive_summary: executiveSummary
    });
    alert('Chart saved!');
  };

  const generateSummary = async () => {
    if (!chartData) {
      alert('Please generate chart preview first');
      return;
    }
    
    setSummaryLoading(true);
    try {
      const validGroups = seriesGroups.filter(g => g.item_ids.length > 0);
      const res = await api.generateSummary(
        id,
        validGroups,
        startDate,
        endDate,
        { name: chartSettings.name, title: chartSettings.title }
      );
      setExecutiveSummary(res.data.summary);
    } catch (err) {
      alert('Failed to generate summary: ' + err.message);
    }
    setSummaryLoading(false);
  };

  const toggleLegendItem = (name) => {
    const updatedItems = legendItems.map(item => 
      item.name === name ? { ...item, visible: !item.visible } : item
    );
    setLegendItems(updatedItems);
    
    const hiddenSeries = updatedItems.filter(i => !i.visible).map(i => i.name);
    setChartData(prev => ({
      ...prev,
      legend: {
        ...prev.legend,
        selected: updatedItems.reduce((acc, item) => {
          acc[item.name] = item.visible;
          return acc;
        }, {})
      }
    }));
  };

  const addAnnotation = () => {
    const newAnnotation = {
      id: Date.now(),
      text: '',
      position: { x: 150, y: 150 + annotations.length * 30 }
    };
    setAnnotations([...annotations, newAnnotation]);
  };

  const updateAnnotation = (id, updates) => {
    setAnnotations(prev => prev.map(ann => 
      ann.id === id ? { ...ann, ...updates } : ann
    ));
  };

  const deleteAnnotation = (id) => {
    setAnnotations(prev => prev.filter(ann => ann.id !== id));
  };

  const addVerticalLineAnnotation = () => {
    const newAnnotation = {
      id: Date.now(),
      date: '',
      label: '',
      color: '#ff4d4f',
      lineStyle: 'solid'
    };
    setVerticalLineAnnotations([...verticalLineAnnotations, newAnnotation]);
  };

  const updateVerticalLineAnnotation = (id, updates) => {
    setVerticalLineAnnotations(prev => prev.map(ann => 
      ann.id === id ? { ...ann, ...updates } : ann
    ));
  };

  const deleteVerticalLineAnnotation = (id) => {
    setVerticalLineAnnotations(prev => prev.filter(ann => ann.id !== id));
  };

  const exportChartAsImage = async () => {
    if (!chartContainerRef.current) return;
    
    try {
      const canvas = await html2canvas(chartContainerRef.current, {
        backgroundColor: chartSettings.backgroundColor,
        scale: 2,
        logging: false
      });
      
      const link = document.createElement('a');
      link.download = `${chartSettings.name || 'chart'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export chart');
    }
  };

  const handleChatMessage = async (message) => {
    // Add user message
    const userMsg = { role: 'user', content: message };
    setChatMessages(prev => [...prev, userMsg]);
    setIsChatLoading(true);
    
    try {
      const response = await api.chatWithChart(
        id,
        chartData,
        annotations,
        executiveSummary,
        message,
        chatMessages
      );
      
      console.log('Chat response:', response.data);
      
      // Add assistant message with actions
      const assistantMsg = {
        role: 'assistant',
        content: response.data.message,
        actions: response.data.actions || []
      };
      
      console.log('Assistant message:', assistantMsg);
      
      setChatMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        actions: []
      }]);
    }
    
    setIsChatLoading(false);
  };

  const handleApplyAction = (action) => {
    console.log('Applying action:', action);
    
    if (!action || !action.type) {
      console.error('Invalid action:', action);
      alert('Invalid action format');
      return;
    }
    
    switch (action.type) {
      case 'change_chart_type':
        seriesGroups.forEach((group, idx) => {
          updateGroup(idx, 'chartType', action.value);
        });
        setTimeout(() => loadChartData(), 100);
        alert(`Chart type changed to ${action.value}`);
        break;
        
      case 'add_annotation':
        if (!action.value || !action.value.text) {
          alert('Invalid annotation data');
          return;
        }
        const newAnn = {
          id: Date.now(),
          text: action.value.text,
          position: { 
            x: parseInt(action.value.x) || 150, 
            y: parseInt(action.value.y) || 150 
          }
        };
        setAnnotations(prev => {
          const updated = [...prev, newAnn];
          console.log('Annotations updated:', updated);
          return updated;
        });
        alert('Annotation added! You can drag it to reposition.');
        break;
        
      case 'update_summary':
        if (!action.value) {
          return;
        }
        // Preserve line breaks and formatting
        const formattedSummary = action.value.replace(/\\n/g, '\n');
        setExecutiveSummary(formattedSummary);
        
        // Scroll to summary section with highlight
        setTimeout(() => {
          if (summaryRef.current) {
            summaryRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Highlight the summary briefly
            summaryRef.current.style.border = '3px solid #52c41a';
            summaryRef.current.style.transition = 'border 0.3s ease';
            setTimeout(() => {
              summaryRef.current.style.border = '1px solid #d9d9d9';
            }, 2000);
          }
        }, 100);
        break;
        
      case 'change_colors':
        if (!Array.isArray(action.value)) {
          alert('Invalid color data');
          return;
        }
        action.value.forEach((color, idx) => {
          if (idx < seriesGroups.length) {
            updateGroup(idx, 'color', color);
          }
        });
        setTimeout(() => loadChartData(), 100);
        alert('Colors updated!');
        break;
        
      case 'adjust_date_range':
        if (!action.value || !action.value.start || !action.value.end) {
          alert('Invalid date range data');
          return;
        }
        setStartDate(action.value.start);
        setEndDate(action.value.end);
        setTimeout(() => loadChartData(), 100);
        alert('Date range adjusted!');
        break;
        
      default:
        console.log('Unknown action type:', action.type);
        alert(`Unknown action: ${action.type}`);
    }
  };

  if (!dataset) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <div className="card">
        <h1>Chart Builder - {dataset.name}</h1>
      </div>

      {/* Horizontal Collapsible Sections */}
      <div className="card">
        {/* Series Groups Section */}
        <div style={{ border: '2px solid #91d5ff', borderRadius: '8px', padding: '10px', marginBottom: 10 }}>
          <div 
            onClick={() => toggleSection('series')}
            style={{ 
              cursor: 'pointer', 
              padding: '12px 16px', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              background: 'linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%)',
              borderRadius: '6px',
              marginBottom: openSections.series ? 10 : 0,
              border: '1px solid #91d5ff'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 20 }}>📊</span>
              <h3 style={{ margin: 0, color: '#0050b3' }}>1. Series Groups</h3>
            </div>
            <span style={{ color: '#0050b3', fontSize: 18 }}>{openSections.series ? '▼' : '▶'}</span>
          </div>
          {openSections.series && (
            <div style={{ padding: '10px 0 20px' }}>
              <button className="btn btn-primary" onClick={addGroup} style={{ marginBottom: 10 }}>
                + Add Group
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 15 }}>
                {seriesGroups.map((group, gIndex) => {
                  const filteredItems = getFilteredItems(group);
                  const uniqueLevels = [...new Set(items.map(item => item.level))].sort();
                  
                  return (
                  <div key={gIndex} style={{ border: '1px solid #ddd', padding: 10, borderRadius: 4 }}>
                    <div style={{ display: 'flex', gap: 5, marginBottom: 8 }}>
                      <input 
                        className="input" 
                        style={{ flex: 1, fontSize: 13, padding: '6px' }}
                        value={group.name}
                        onChange={e => updateGroup(gIndex, 'name', e.target.value)}
                        placeholder="Series name"
                      />
                      <input 
                        type="color"
                        value={group.color || getColorFromPalette(chartSettings.colorPalette, gIndex)}
                        onChange={e => updateGroup(gIndex, 'color', e.target.value)}
                        style={{ width: 40, cursor: 'pointer' }}
                      />
                      <span style={{
                        padding: '6px 10px',
                        fontSize: 10,
                        fontWeight: 'bold',
                        borderRadius: 3,
                        background: group.chartType === 'line' ? '#1890ff' : (group.chartType === 'bar' || group.chartType === 'horizontalBar') ? '#52c41a' : '#fa8c16',
                        color: 'white'
                      }}>
                        {group.chartType === 'bar' ? 'BARV' : group.chartType === 'horizontalBar' ? 'BARH' : (group.chartType || 'line').toUpperCase()}
                      </span>
                      <button 
                        className="btn btn-danger" 
                        onClick={() => removeGroup(gIndex)}
                        style={{ fontSize: 12, padding: '6px 10px' }}
                      >
                        ×
                      </button>
                    </div>
                    
                    <select 
                      className="input" 
                      style={{ width: '100%', marginBottom: 8, fontSize: 13, padding: '6px' }}
                      value={group.aggregation}
                      onChange={e => updateGroup(gIndex, 'aggregation', e.target.value)}
                    >
                      <option value="none">No Aggregation</option>
                      <option value="sum">Sum</option>
                      <option value="avg">Average</option>
                    </select>

                    <select 
                      className="input" 
                      style={{ width: '100%', marginBottom: 8, fontSize: 13, padding: '6px' }}
                      value={group.chartType || 'line'}
                      onChange={e => updateGroup(gIndex, 'chartType', e.target.value)}
                    >
                      <option value="line">Line Chart</option>
                      <option value="bar">Bar Chart (Vertical)</option>
                      <option value="horizontalBar">Bar Chart (Horizontal)</option>
                      <option value="area">Area Chart</option>
                    </select>

                    {/* Search and Filter Controls */}
                    <div style={{ marginBottom: 8, padding: 8, background: '#f9f9f9', borderRadius: 4 }}>
                      <input 
                        className="input" 
                        style={{ width: '100%', marginBottom: 6, fontSize: 12, padding: '6px' }}
                        placeholder="🔍 Search indicators..."
                        value={group.searchTerm || ''}
                        onChange={e => updateGroup(gIndex, 'searchTerm', e.target.value)}
                      />
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <select 
                          className="input" 
                          style={{ flex: 1, fontSize: 11, padding: '4px' }}
                          value={group.levelFilter || 'all'}
                          onChange={e => updateGroup(gIndex, 'levelFilter', e.target.value)}
                        >
                          <option value="all">All Levels</option>
                          {uniqueLevels.map(level => (
                            <option key={level} value={level}>Level {level}</option>
                          ))}
                        </select>
                        <button 
                          onClick={() => clearGroupSelection(gIndex)}
                          style={{
                            fontSize: 10,
                            padding: '4px 8px',
                            background: '#ff4d4f',
                            color: 'white',
                            border: 'none',
                            borderRadius: 3,
                            cursor: 'pointer'
                          }}
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <div style={{ maxHeight: 200, overflow: 'auto', fontSize: 12, background: '#fff', padding: 8, border: '1px solid #e8e8e8', borderRadius: 4 }}>
                      {filteredItems.length > 0 ? (
                        filteredItems.map(item => (
                          <div key={item.id} style={{ paddingLeft: item.level * 10, marginBottom: 3 }}>
                            <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                              <input 
                                type="checkbox" 
                                checked={group.item_ids.includes(item.id)}
                                onChange={() => toggleItemInGroup(gIndex, item.id)}
                                style={{ marginRight: 6 }}
                              />
                              <span style={{ fontSize: 11 }}>
                                {item.name.substring(0, 50)}{item.name.length > 50 ? '...' : ''}
                              </span>
                            </label>
                          </div>
                        ))
                      ) : (
                        <div style={{ textAlign: 'center', color: '#999', padding: 20, fontSize: 11 }}>
                          No items found. Try different search or filter.
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: '#666', marginTop: 5, display: 'flex', justifyContent: 'space-between' }}>
                      <span>{group.item_ids.length} selected</span>
                      <span>{filteredItems.length} of {items.length} shown</span>
                    </div>
                  </div>
                )})}
              </div>
            </div>
          )}
        </div>

        {/* Chart Settings Section */}
        <div style={{ border: '2px solid #adc6ff', borderRadius: '8px', padding: '10px', marginBottom: 10 }}>
          <div 
            onClick={() => toggleSection('chart')}
            style={{ 
              cursor: 'pointer', 
              padding: '12px 16px', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              background: 'linear-gradient(135deg, #f0f5ff 0%, #d6e4ff 100%)',
              borderRadius: '6px',
              marginBottom: openSections.chart ? 10 : 0,
              border: '1px solid #adc6ff'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 20 }}>⚙️</span>
              <h3 style={{ margin: 0, color: '#1d39c4' }}>2. Chart Settings</h3>
            </div>
            <span style={{ color: '#1d39c4', fontSize: 18 }}>{openSections.chart ? '▼' : '▶'}</span>
          </div>
          {openSections.chart && (
            <div style={{ padding: '10px 0 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 15 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 'bold' }}>Chart Name</label>
                <input 
                  className="input" 
                  value={chartSettings.name}
                  onChange={e => setChartSettings({...chartSettings, name: e.target.value})}
                />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 'bold' }}>Chart Title</label>
                <input 
                  className="input" 
                  value={chartSettings.title}
                  onChange={e => setChartSettings({...chartSettings, title: e.target.value})}
                />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 'bold' }}>Color Palette</label>
                <select className="input" value={chartSettings.colorPalette} onChange={e => setChartSettings({...chartSettings, colorPalette: e.target.value})}>
                  {Object.entries(COLOR_PALETTES).map(([key, palette]) => (
                    <option key={key} value={key}>{palette.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 'bold' }}>Title Font Size</label>
                <input 
                  type="number" 
                  className="input" 
                  value={chartSettings.titleFontSize}
                  onChange={e => setChartSettings({...chartSettings, titleFontSize: parseInt(e.target.value)})}
                />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 'bold' }}>Line Width</label>
                <input 
                  type="number" 
                  className="input" 
                  value={chartSettings.lineWidth}
                  onChange={e => setChartSettings({...chartSettings, lineWidth: parseInt(e.target.value)})}
                />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 'bold' }}>Background Color</label>
                <input 
                  type="color" 
                  value={chartSettings.backgroundColor}
                  onChange={e => setChartSettings({...chartSettings, backgroundColor: e.target.value})}
                  style={{ width: '100%', height: 38, cursor: 'pointer' }}
                />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 'bold' }}>Start Date</label>
                <input 
                  className="input" 
                  type="date" 
                  value={startDate?.split('T')[0]} 
                  onChange={e => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 'bold' }}>End Date</label>
                <input 
                  className="input" 
                  type="date" 
                  value={endDate?.split('T')[0]} 
                  onChange={e => setEndDate(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        {/* Legend and Axes Settings Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
          {/* Legend Settings Section */}
          <div style={{ border: '2px solid #ffa940', borderRadius: '8px', padding: '10px' }}>
            <div 
              onClick={() => toggleSection('legend')}
              style={{ 
                cursor: 'pointer', 
                padding: '12px 16px', 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                background: 'linear-gradient(135deg, #fff7e6 0%, #ffd591 100%)',
                borderRadius: '6px',
                marginBottom: openSections.legend ? 10 : 0,
                border: '1px solid #ffa940'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 20 }}>🏷️</span>
                <h3 style={{ margin: 0, color: '#ad6800' }}>3. Legend Settings</h3>
              </div>
              <span style={{ color: '#ad6800', fontSize: 18 }}>{openSections.legend ? '▼' : '▶'}</span>
            </div>
            {openSections.legend && (
              <div style={{ padding: '10px 0 20px' }}>
                <div style={{ display: 'flex', gap: 15, marginBottom: 15, alignItems: 'center', padding: 10, background: '#f5f5f5', borderRadius: 4 }}>
                  <label style={{ fontSize: 13, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input 
                      type="checkbox" 
                      checked={legendSettings.floating}
                      onChange={e => setLegendSettings({...legendSettings, floating: e.target.checked})}
                    />
                    🎯 Floating Draggable Legend
                  </label>
                  <span style={{ fontSize: 11, color: '#666' }}>
                    {legendSettings.floating ? '✓ Drag the blue legend panel anywhere on the chart!' : 'Legend fixed at selected position'}
                  </span>
                </div>
                <div style={{ marginBottom: 15, padding: 8, background: '#e6f7ff', borderRadius: 4, border: '1px solid #91d5ff', fontSize: 12, color: '#0050b3' }}>
                  💡 <strong>Tip:</strong> When floating legend is enabled, a draggable legend panel appears on the chart. Click and drag it anywhere!
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 15 }}>
                  {!legendSettings.floating && (
                    <div>
                      <label style={{ fontSize: 13, fontWeight: 'bold' }}>Position</label>
                      <select className="input" value={legendSettings.position} onChange={e => setLegendSettings({...legendSettings, position: e.target.value})}>
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                        <option value="left">Left</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                  )}
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 'bold' }}>Font Size</label>
                    <input 
                      type="number" 
                      className="input" 
                      value={legendSettings.fontSize}
                      onChange={e => setLegendSettings({...legendSettings, fontSize: parseInt(e.target.value)})}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 'bold' }}>Show Legend</label>
                    <input 
                      type="checkbox" 
                      checked={legendSettings.show}
                      onChange={e => setLegendSettings({...legendSettings, show: e.target.checked})}
                      style={{ marginTop: 10 }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Axes Settings Section */}
          <div style={{ border: '2px solid #95de64', borderRadius: '8px', padding: '10px' }}>
            <div 
              onClick={() => toggleSection('axes')}
              style={{ 
                cursor: 'pointer', 
                padding: '12px 16px', 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                background: 'linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%)',
                borderRadius: '6px',
                marginBottom: openSections.axes ? 10 : 0,
                border: '1px solid #95de64'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 20 }}>📊</span>
                <h3 style={{ margin: 0, color: '#389e0d' }}>4. Axis Settings</h3>
              </div>
              <span style={{ color: '#389e0d', fontSize: 18 }}>{openSections.axes ? '▼' : '▶'}</span>
            </div>
            {openSections.axes && (
              <div style={{ padding: '10px 0 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 15 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 'bold' }}>X-Axis Label</label>
                  <input 
                    className="input" 
                    value={axesSettings.xLabel}
                    onChange={e => setAxesSettings({...axesSettings, xLabel: e.target.value})}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 'bold' }}>Y-Axis Label</label>
                  <input 
                    className="input" 
                    value={axesSettings.yLabel}
                    onChange={e => setAxesSettings({...axesSettings, yLabel: e.target.value})}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 'bold' }}>Font Size</label>
                  <input 
                    type="number" 
                    className="input" 
                    value={axesSettings.fontSize}
                    onChange={e => setAxesSettings({...axesSettings, fontSize: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 'bold' }}>Show Grid</label>
                  <input 
                    type="checkbox" 
                    checked={axesSettings.showGrid}
                    onChange={e => setAxesSettings({...axesSettings, showGrid: e.target.checked})}
                    style={{ marginTop: 10 }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 10, paddingTop: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={loadChartData}>Generate Preview</button>
          <button className="btn btn-primary" onClick={saveChart}>Save Chart</button>
          <button className="btn btn-primary" onClick={savePreferences}>Save as Default Settings</button>
          {chartData && (
            <>
              <button className="btn btn-primary" onClick={addAnnotation} style={{ background: '#faad14', borderColor: '#faad14' }}>
                + Add Floating Note
              </button>
              <button className="btn btn-primary" onClick={exportChartAsImage} style={{ background: '#52c41a', borderColor: '#52c41a' }}>
                📥 Export as Image
              </button>
            </>
          )}
        </div>
        
        {chartData && (
          <VerticalLineAnnotation
            annotations={verticalLineAnnotations}
            onAdd={addVerticalLineAnnotation}
            onUpdate={updateVerticalLineAnnotation}
            onDelete={deleteVerticalLineAnnotation}
          />
        )}
      </div>

      {/* Chart Preview - Full Width */}
      <div className="card">
        <h3>Preview</h3>
        {chartData ? (
          <div ref={chartContainerRef} style={{ position: 'relative', background: chartSettings.backgroundColor }}>
            <ReactECharts option={chartData} style={{ height: 600, width: '100%' }} />
            {legendSettings.show && legendSettings.floating && (
              <DraggableLegend 
                items={legendItems} 
                onToggle={toggleLegendItem}
                position={{ x: 20, y: 60 }}
                fontSize={legendSettings.fontSize}
              />
            )}
            {annotations.map(ann => (
              <DraggableAnnotation
                key={ann.id}
                id={ann.id}
                initialText={ann.text}
                initialPosition={ann.position}
                onUpdate={updateAnnotation}
                onDelete={deleteAnnotation}
              />
            ))}
          </div>
        ) : (
          <p>Configure series groups and click Generate Preview</p>
        )}
      </div>

      {/* Executive Summary Section */}
      {chartData && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
            <h3 style={{ margin: 0 }}>Executive Summary</h3>
            <button 
              className="btn btn-primary" 
              onClick={generateSummary}
              disabled={summaryLoading}
              style={{ fontSize: 13, padding: '8px 16px' }}
            >
              {summaryLoading ? 'Generating...' : 'Generate Summary (AI)'}
            </button>
          </div>
          
          {executiveSummary ? (
            <textarea
              ref={summaryRef}
              value={executiveSummary}
              onChange={e => setExecutiveSummary(e.target.value)}
              style={{
                width: '100%',
                minHeight: 250,
                padding: 12,
                fontSize: 14,
                lineHeight: 1.6,
                border: '1px solid #d9d9d9',
                borderRadius: 4,
                fontFamily: 'inherit',
                resize: 'vertical'
              }}
              placeholder="Click 'Generate Summary' to create an AI-powered executive summary..."
            />
          ) : (
            <p style={{ color: '#999', fontStyle: 'italic' }}>
              Click "Generate Summary" to create an AI-powered executive summary of this chart.
            </p>
          )}
        </div>
      )}

      {/* Floating Chat Button - Always Visible */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          style={{
            position: 'fixed',
            right: 30,
            bottom: 30,
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--frbsf-navy) 0%, #002952 100%)',
            color: '#fff',
            border: '4px solid var(--frbsf-teal)',
            fontSize: 42,
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(0, 51, 102, 0.4)',
            zIndex: 1999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
            animation: 'pulse 2s infinite'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.1)';
            e.currentTarget.style.boxShadow = '0 12px 32px rgba(0, 163, 224, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 51, 102, 0.4)';
          }}
          title="AI Assistant - Ask me anything!"
        >
          👨‍💼
        </button>
      )}
      
      <FloatingChatbot
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onSendMessage={handleChatMessage}
        messages={chatMessages}
        isLoading={isChatLoading}
        onApplyAction={handleApplyAction}
        items={items}
        dataset={dataset}
      />
      
      <style>{`
        @keyframes pulse {
          0%, 100% { box-shadow: 0 8px 24px rgba(0, 51, 102, 0.4); }
          50% { box-shadow: 0 8px 32px rgba(0, 163, 224, 0.8), 0 0 0 8px rgba(0, 163, 224, 0.2); }
        }
      `}</style>
    </div>
  );
}
