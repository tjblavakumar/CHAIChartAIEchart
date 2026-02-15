// FRBSF-style chart templates and configurations

export const FRBSF_CHART_TEMPLATES = {
  cpiContributions: {
    name: 'CPI Contributions (Stacked Bar + Line)',
    description: 'FRBSF-style stacked bar chart with line overlay for total',
    
    // Color scheme from FRBSF CPI charts
    colors: {
      foodEnergy: '#87CEEB',      // Light blue
      coreGoods: '#90EE90',       // Light green
      coreServices: '#FFD700',    // Yellow/Gold
      shelter: '#1E3A8A',         // Dark blue
      totalLine: '#000000'        // Black for total line
    },
    
    // Default configuration
    getConfig: (seriesData, options = {}) => {
      const {
        title = 'CPI Year-over-Year Contributions',
        yAxisLabel = 'Percentage points',
        xAxisLabel = '',
        showLegend = true,
        legendPosition = 'bottom',
        backgroundColor = '#ffffff',
        floatingLegend = false
      } = options;
      
      return {
        title: {
          text: title,
          textStyle: {
            fontSize: 16,
            fontWeight: 'normal',
            color: '#333'
          },
          left: 'center',
          top: 10
        },
        
        backgroundColor,
        
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          formatter: (params) => {
            let result = `<strong>${params[0].axisValue}</strong><br/>`;
            params.forEach(item => {
              result += `${item.marker} ${item.seriesName}: ${item.value?.toFixed(2) || 'N/A'}<br/>`;
            });
            return result;
          }
        },
        
        legend: showLegend ? (floatingLegend ? {
          left: 'auto',
          right: 20,
          top: 60,
          orient: 'vertical',
          textStyle: {
            fontSize: 11,
            color: '#666'
          },
          itemWidth: 20,
          itemHeight: 12,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#1890ff',
          borderWidth: 2,
          padding: 10,
          borderRadius: 4,
          shadowBlur: 6,
          shadowColor: 'rgba(24, 144, 255, 0.3)'
        } : {
          [legendPosition]: legendPosition === 'left' || legendPosition === 'right' ? '5%' : 10,
          orient: legendPosition === 'left' || legendPosition === 'right' ? 'vertical' : 'horizontal',
          textStyle: {
            fontSize: 11,
            color: '#666'
          },
          itemWidth: 20,
          itemHeight: 12
        }) : { show: false },
        
        grid: {
          left: '3%',
          right: '4%',
          bottom: legendPosition === 'bottom' ? '15%' : '10%',
          top: '15%',
          containLabel: true
        },
        
        xAxis: {
          type: 'time',
          name: xAxisLabel,
          nameTextStyle: {
            fontSize: 11,
            color: '#666'
          },
          axisLine: {
            lineStyle: { color: '#999' }
          },
          axisLabel: {
            fontSize: 10,
            color: '#666'
          },
          splitLine: {
            show: false
          }
        },
        
        yAxis: {
          type: 'value',
          name: yAxisLabel,
          nameTextStyle: {
            fontSize: 11,
            color: '#666'
          },
          axisLine: {
            lineStyle: { color: '#999' }
          },
          axisLabel: {
            fontSize: 10,
            color: '#666',
            formatter: '{value}'
          },
          splitLine: {
            lineStyle: {
              color: '#e8e8e8',
              type: 'solid'
            }
          }
        },
        
        series: seriesData,
        
        toolbox: {
          feature: {
            dataZoom: {
              yAxisIndex: 'none'
            },
            saveAsImage: {
              title: 'Save',
              pixelRatio: 2
            }
          },
          right: 20,
          top: 10
        },
        
        dataZoom: [
          {
            type: 'inside',
            start: 0,
            end: 100
          }
        ]
      };
    }
  }
};

// Helper function to create FRBSF-style stacked bar series
export const createFRBSFStackedSeries = (data, config = {}) => {
  const {
    stackedSeries = [],  // Array of { name, data, color }
    lineSeries = [],     // Array of { name, data, color }
    stackName = 'total'
  } = config;
  
  const series = [];
  
  // Add stacked bar series
  stackedSeries.forEach((s, idx) => {
    series.push({
      name: s.name,
      type: 'bar',
      stack: stackName,
      data: s.data,
      itemStyle: {
        color: s.color
      },
      emphasis: {
        focus: 'series'
      },
      barMaxWidth: 30
    });
  });
  
  // Add line series (typically for total)
  lineSeries.forEach((s, idx) => {
    series.push({
      name: s.name,
      type: 'line',
      data: s.data,
      lineStyle: {
        color: s.color,
        width: 2
      },
      itemStyle: {
        color: s.color
      },
      symbol: 'circle',
      symbolSize: 4,
      z: 10  // Ensure line is on top
    });
  });
  
  return series;
};

// Preset for FRBSF CPI 4-component chart
export const createFRBSFCPIChart = (chartData, options = {}) => {
  const template = FRBSF_CHART_TEMPLATES.cpiContributions;
  
  // Expected chartData structure:
  // {
  //   dates: ['2020-01-01', '2020-02-01', ...],
  //   foodEnergy: [0.5, 0.3, ...],
  //   coreGoods: [0.2, 0.4, ...],
  //   coreServices: [1.2, 1.3, ...],
  //   shelter: [0.8, 0.9, ...],
  //   total: [2.7, 2.9, ...]  // Optional line overlay
  // }
  
  const stackedSeries = [
    {
      name: 'Food & Energy',
      data: chartData.dates.map((date, i) => [date, chartData.foodEnergy[i]]),
      color: template.colors.foodEnergy
    },
    {
      name: 'Core Goods',
      data: chartData.dates.map((date, i) => [date, chartData.coreGoods[i]]),
      color: template.colors.coreGoods
    },
    {
      name: 'Core Services',
      data: chartData.dates.map((date, i) => [date, chartData.coreServices[i]]),
      color: template.colors.coreServices
    },
    {
      name: 'Shelter',
      data: chartData.dates.map((date, i) => [date, chartData.shelter[i]]),
      color: template.colors.shelter
    }
  ];
  
  const lineSeries = chartData.total ? [
    {
      name: 'Total CPI',
      data: chartData.dates.map((date, i) => [date, chartData.total[i]]),
      color: template.colors.totalLine
    }
  ] : [];
  
  const series = createFRBSFStackedSeries(null, { stackedSeries, lineSeries });
  
  return template.getConfig(series, options);
};

export default FRBSF_CHART_TEMPLATES;
