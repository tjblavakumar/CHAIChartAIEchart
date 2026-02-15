import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function ChartCloner() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [fredUrl, setFredUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [validationResult, setValidationResult] = useState(null);
  const [seriesList, setSeriesList] = useState(null);
  const [selectedSeriesId, setSelectedSeriesId] = useState(null);
  const [extractedColors, setExtractedColors] = useState([]);
  const [chartType, setChartType] = useState('line');
  const [colorMapping, setColorMapping] = useState({});
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const validateUrl = async () => {
    if (!fredUrl) {
      setError('Please enter a FRED URL');
      return;
    }
    
    setProcessing(true);
    setError(null);
    try {
      const response = await api.validateFredUrl(fredUrl, selectedSeriesId);
      if (response.data.valid) {
        if (response.data.type === 'graph' && !selectedSeriesId) {
          // Graph URL - show series selection
          setSeriesList(response.data.series_list);
          setValidationResult(response.data);
        } else {
          // Series URL or graph with selection - proceed
          setValidationResult(response.data);
          setSeriesList(null);
          setStep(2);
        }
      } else {
        setError(response.data.error || 'Invalid FRED URL');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to validate URL');
    }
    setProcessing(false);
  };

  const cloneChart = async () => {
    setProcessing(true);
    setError(null);
    setProgress('Analyzing image and downloading data...');
    
    try {
      const response = await api.cloneChart(fredUrl, imageFile, null, selectedSeriesId);
      
      if (response.data.success) {
        setResult(response.data);
        // Extract colors from response
        const colors = response.data.chart_config?.colors || [];
        setExtractedColors(colors);
        
        // Auto-detect chart type from image analysis
        const detectedType = response.data.chart_config?.chart_type || 'line';
        setChartType(detectedType);
        
        // Auto-map colors to series (first series gets first color, etc.)
        const items = response.data.chart_config?.selected_items || [];
        const mapping = {};
        items.forEach((itemId, index) => {
          mapping[itemId] = colors[index % colors.length];
        });
        setColorMapping(mapping);
        
        setStep(3); // Go to review step
      } else {
        setError(response.data.error || 'Chart cloning failed');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to clone chart');
    }
    setProcessing(false);
  };

  const goToChartBuilder = () => {
    // Pass color mapping and chart type as URL params
    const params = new URLSearchParams({
      chartType: chartType,
      colors: JSON.stringify(colorMapping),
      autoPreview: 'true'
    });
    navigate(`/chart-builder/${result.dataset_id}?${params.toString()}`);
  };

  return (
    <div className="container" style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div className="card" style={{ background: 'linear-gradient(135deg, var(--frbsf-navy) 0%, #002952 100%)', color: 'white', marginBottom: 20 }}>
        <h1 style={{ margin: 0, color: 'white' }}>🎨 Chart Cloner</h1>
        <p style={{ margin: '10px 0 0 0', opacity: 0.9 }}>
          Automatically recreate charts from FRED data with your custom style
        </p>
      </div>

      {/* Progress Steps */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 30, gap: 20 }}>
        {[1, 2, 3, 4].map(s => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: step >= s ? 'var(--frbsf-teal)' : '#e0e0e0',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold'
            }}>
              {s}
            </div>
            <span style={{ color: step >= s ? 'var(--frbsf-teal)' : '#999', fontWeight: step === s ? 'bold' : 'normal' }}>
              {s === 1 ? 'URL' : s === 2 ? 'Image' : s === 3 ? 'Review' : 'Done'}
            </span>
            {s < 4 && <span style={{ color: '#ccc', margin: '0 10px' }}>→</span>}
          </div>
        ))}
      </div>

      {/* Step 1: FRED URL */}
      {step === 1 && (
        <div className="card">
          <h2>Step 1: Enter FRED URL</h2>
          <p style={{ color: '#666', marginBottom: 20 }}>
            Paste the URL of the FRED series you want to clone (e.g., https://fred.stlouisfed.org/series/PCE/)
          </p>
          
          <input
            type="text"
            placeholder="https://fred.stlouisfed.org/series/PCE/ or https://fred.stlouisfed.org/graph/?g=..."
            value={fredUrl}
            onChange={(e) => setFredUrl(e.target.value)}
            style={{
              width: '100%',
              padding: 12,
              fontSize: 14,
              border: '2px solid #e0e0e0',
              borderRadius: 6,
              marginBottom: 15
            }}
            onKeyPress={(e) => e.key === 'Enter' && validateUrl()}
          />

          {/* Series Selection for Graph URLs */}
          {seriesList && (
            <div style={{ marginBottom: 20, padding: 15, background: '#f9f9f9', borderRadius: 8 }}>
              <h3 style={{ fontSize: 16, marginBottom: 10 }}>📊 Select a Series from Graph</h3>
              <p style={{ fontSize: 13, color: '#666', marginBottom: 15 }}>
                This graph contains multiple series. Choose one to clone:
              </p>
              <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                {seriesList.map((series) => (
                  <div
                    key={series.id}
                    onClick={() => setSelectedSeriesId(series.id)}
                    style={{
                      padding: 12,
                      marginBottom: 8,
                      border: selectedSeriesId === series.id ? '2px solid var(--frbsf-teal)' : '1px solid #ddd',
                      background: selectedSeriesId === series.id ? '#E6F7FF' : 'white',
                      borderRadius: 6,
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ fontWeight: 'bold', marginBottom: 4 }}>{series.title}</div>
                    <div style={{ fontSize: 12, color: '#666' }}>ID: {series.id}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div style={{ padding: 12, background: '#fff3f3', border: '1px solid #ffcdd2', borderRadius: 6, color: '#c62828', marginBottom: 15 }}>
              ❌ {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => navigate('/')} className="btn">
              Cancel
            </button>
            <button 
              onClick={validateUrl} 
              className="btn btn-primary"
              disabled={processing || !fredUrl || (seriesList && !selectedSeriesId)}
            >
              {processing ? 'Validating...' : seriesList ? 'Continue with Selected Series →' : 'Next →'}
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Upload Image */}
      {step === 2 && (
        <div className="card">
          <h2>Step 2: Upload Reference Image</h2>
          <p style={{ color: '#666', marginBottom: 20 }}>
            Upload a chart image to extract colors and style. We'll recreate the chart using <strong>{validationResult?.title}</strong> data.
          </p>

          {/* Image Upload */}
          <div style={{
            border: '2px dashed #ccc',
            borderRadius: 8,
            padding: 40,
            textAlign: 'center',
            marginBottom: 20,
            background: imagePreview ? '#f9f9f9' : 'white'
          }}>
            {imagePreview ? (
              <div>
                <img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 300, borderRadius: 6 }} />
                <button 
                  onClick={() => { setImageFile(null); setImagePreview(null); }}
                  style={{ marginTop: 15, padding: '8px 16px', background: '#f0f0f0', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                >
                  Change Image
                </button>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 48, marginBottom: 10 }}>📸</div>
                <p style={{ marginBottom: 15 }}>Drag & drop or click to upload</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  style={{ display: 'none' }}
                  id="imageUpload"
                />
                <label htmlFor="imageUpload" className="btn btn-primary" style={{ cursor: 'pointer' }}>
                  Choose Image
                </label>
              </div>
            )}
          </div>

          {error && (
            <div style={{ padding: 12, background: '#fff3f3', border: '1px solid #ffcdd2', borderRadius: 6, color: '#c62828', marginBottom: 15 }}>
              ❌ {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setStep(1)} className="btn">
              ← Back
            </button>
            <button 
              onClick={cloneChart} 
              className="btn btn-primary"
              disabled={processing || !imageFile}
            >
              {processing ? 'Cloning...' : 'Clone Chart 🚀'}
            </button>
          </div>

          {processing && (
            <div style={{ marginTop: 20, padding: 15, background: '#e3f2fd', borderRadius: 6 }}>
              <div style={{ fontWeight: 'bold', marginBottom: 10 }}>⏳ {progress}</div>
              <div style={{ width: '100%', height: 4, background: '#ccc', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ width: '100%', height: '100%', background: '#667eea', animation: 'progress 2s infinite' }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Review & Map Colors */}
      {step === 3 && result && (
        <div className="card">
          <h2>Step 3: Review & Customize</h2>
          <p style={{ color: '#666', marginBottom: 20 }}>
            Confirm the extracted colors and chart type. Assign colors to your data series.
          </p>

          {/* Extracted Colors */}
          <div style={{ marginBottom: 25 }}>
            <h3 style={{ fontSize: 16, marginBottom: 10 }}>🎨 Extracted Colors from Image</h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {extractedColors.map((color, i) => (
                <div key={i} style={{ textAlign: 'center' }}>
                  <div style={{
                    width: 60,
                    height: 60,
                    background: color,
                    borderRadius: 8,
                    border: '2px solid #ddd',
                    cursor: 'pointer',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }} />
                  <div style={{ fontSize: 11, marginTop: 5, color: '#666' }}>{color}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart Type */}
          <div style={{ marginBottom: 25 }}>
            <h3 style={{ fontSize: 16, marginBottom: 10 }}>📊 Chart Type</h3>
            <div style={{ display: 'flex', gap: 10 }}>
              {['line', 'bar', 'area'].map(type => (
                <button
                  key={type}
                  onClick={() => setChartType(type)}
                  style={{
                    padding: '10px 20px',
                    border: chartType === type ? '2px solid var(--frbsf-teal)' : '2px solid #e0e0e0',
                    background: chartType === type ? '#E6F7FF' : 'white',
                    borderRadius: 6,
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    fontWeight: chartType === type ? 'bold' : 'normal',
                    color: chartType === type ? 'var(--frbsf-teal)' : '#666'
                  }}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Color Mapping */}
          <div style={{ marginBottom: 25 }}>
            <h3 style={{ fontSize: 16, marginBottom: 10 }}>🎯 Assign Colors to Data Series</h3>
            <div style={{ background: '#f9f9f9', padding: 15, borderRadius: 8 }}>
              {result.chart_config?.selected_items?.map((itemId, index) => {
                const itemName = result.items?.find(i => i.id === itemId)?.name || `Series ${index + 1}`;
                return (
                  <div key={itemId} style={{ marginBottom: 15, display: 'flex', alignItems: 'center', gap: 15 }}>
                    <div style={{ flex: 1, fontWeight: 'bold' }}>{itemName}</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {extractedColors.map((color, colorIndex) => (
                        <div
                          key={colorIndex}
                          onClick={() => setColorMapping({ ...colorMapping, [itemId]: color })}
                          style={{
                            width: 40,
                            height: 40,
                            background: color,
                            borderRadius: 6,
                            border: colorMapping[itemId] === color ? '3px solid var(--frbsf-teal)' : '2px solid #ddd',
                            cursor: 'pointer',
                            boxShadow: colorMapping[itemId] === color ? '0 0 8px rgba(0, 163, 224, 0.5)' : 'none'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setStep(2)} className="btn">
              ← Back
            </button>
            <button onClick={() => setStep(4)} className="btn btn-primary">
              Continue to Chart Builder →
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Success */}
      {step === 4 && result && (
        <div className="card">
          <div style={{ textAlign: 'center', padding: 20 }}>
            <div style={{ fontSize: 64, marginBottom: 20 }}>✅</div>
            <h2>Chart Cloned Successfully!</h2>
            <p style={{ color: '#666', marginBottom: 30 }}>
              Your chart has been created from <strong>{result.series_info?.title}</strong>
            </p>

            {/* Summary */}
            <div style={{ background: '#f5f5f5', padding: 20, borderRadius: 8, marginBottom: 30, textAlign: 'left' }}>
              <h3 style={{ marginTop: 0 }}>Chart Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 10, fontSize: 14 }}>
                <strong>Series ID:</strong>
                <span>{result.series_info?.id}</span>
                
                <strong>Chart Type:</strong>
                <span style={{ textTransform: 'capitalize' }}>{result.chart_config?.chart_type}</span>
                
                <strong>Colors Extracted:</strong>
                <div style={{ display: 'flex', gap: 5 }}>
                  {result.chart_config?.colors?.slice(0, 5).map((color, i) => (
                    <div key={i} style={{ width: 30, height: 30, background: color, borderRadius: 4, border: '1px solid #ddd' }} />
                  ))}
                </div>
                
                <strong>Dataset ID:</strong>
                <span>{result.dataset_id}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button onClick={() => navigate('/')} className="btn">
                Back to Home
              </button>
              <button onClick={goToChartBuilder} className="btn btn-primary">
                Open Chart Builder →
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}
