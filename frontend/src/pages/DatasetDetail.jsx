import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import DataChatbot from '../components/DataChatbot';

function OutlierDetails({ details }) {
  const [expandedItems, setExpandedItems] = useState({});
  const [showAllModal, setShowAllModal] = useState(false);

  const toggleItem = (itemName) => {
    setExpandedItems(prev => ({ ...prev, [itemName]: !prev[itemName] }));
  };

  return (
    <div style={{ marginTop: 15, padding: 15, background: '#f9f9f9', borderRadius: 6 }}>
      {/* Summary Card */}
      <div style={{ padding: 15, background: 'white', borderRadius: 6, marginBottom: 15 }}>
        <h4 style={{ margin: '0 0 10px 0' }}>📊 Outlier Summary</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, fontSize: 13 }}>
          <div><strong>Total Outliers:</strong> {details.summary.total_count.toLocaleString()}</div>
          <div><strong>Affected Items:</strong> {details.summary.affected_items}</div>
          <div><strong>Lower Bound:</strong> {details.summary.lower_bound.toFixed(2)}</div>
          <div><strong>Upper Bound:</strong> {details.summary.upper_bound.toFixed(2)}</div>
        </div>
      </div>

      {/* Top 10 Most Extreme */}
      <div style={{ padding: 15, background: 'white', borderRadius: 6, marginBottom: 15 }}>
        <h4 style={{ margin: '0 0 10px 0' }}>🔥 Top 10 Most Extreme Outliers</h4>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: '#fafafa', borderBottom: '2px solid #e8e8e8' }}>
                <th style={{ padding: 8, textAlign: 'left' }}>Date</th>
                <th style={{ padding: 8, textAlign: 'left' }}>Item</th>
                <th style={{ padding: 8, textAlign: 'right' }}>Value</th>
                <th style={{ padding: 8, textAlign: 'right' }}>Z-Score</th>
              </tr>
            </thead>
            <tbody>
              {details.top_10_extreme.map((outlier, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: 8 }}>{outlier.date}</td>
                  <td style={{ padding: 8 }}>{outlier.item_name}</td>
                  <td style={{ padding: 8, textAlign: 'right', fontWeight: 'bold', color: '#ff4d4f' }}>
                    {outlier.value.toFixed(2)}
                  </td>
                  <td style={{ padding: 8, textAlign: 'right', color: '#666' }}>
                    {outlier.z_score.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grouped by Item */}
      <div style={{ padding: 15, background: 'white', borderRadius: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h4 style={{ margin: 0 }}>📁 Outliers by Item</h4>
          <button 
            onClick={() => setShowAllModal(true)}
            style={{
              padding: '5px 12px',
              fontSize: 12,
              background: '#1890ff',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer'
            }}
          >
            View All Items
          </button>
        </div>
        
        {/* Show first 5 items */}
        {details.grouped_by_item.slice(0, 5).map((item, idx) => (
          <div key={idx} style={{ marginBottom: 10, border: '1px solid #e8e8e8', borderRadius: 4 }}>
            <div 
              onClick={() => toggleItem(item.item_name)}
              style={{
                padding: 10,
                background: '#fafafa',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div style={{ fontSize: 13 }}>
                <strong>{item.item_name}</strong>
                <span style={{ marginLeft: 10, color: '#666' }}>({item.count} outliers)</span>
              </div>
              <span>{expandedItems[item.item_name] ? '▼' : '▶'}</span>
            </div>
            {expandedItems[item.item_name] && (
              <div style={{ padding: 10, fontSize: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 8 }}>
                  <div><strong>Min:</strong> {item.min_value.toFixed(2)}</div>
                  <div><strong>Max:</strong> {item.max_value.toFixed(2)}</div>
                  <div><strong>Mean:</strong> {item.mean_value.toFixed(2)}</div>
                  <div><strong>Max Z-Score:</strong> {item.max_z_score.toFixed(2)}</div>
                </div>
                <div><strong>Dates:</strong> {item.dates.slice(0, 10).join(', ')}{item.dates.length > 10 ? '...' : ''}</div>
              </div>
            )}
          </div>
        ))}
        
        {details.grouped_by_item.length > 5 && (
          <div style={{ textAlign: 'center', marginTop: 10, color: '#666', fontSize: 12 }}>
            Showing 5 of {details.grouped_by_item.length} items
          </div>
        )}
      </div>

      {/* Modal for All Items */}
      {showAllModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: 8,
            width: '80%',
            maxWidth: 800,
            maxHeight: '80vh',
            overflow: 'auto',
            padding: 20
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <h3 style={{ margin: 0 }}>All Items with Outliers ({details.grouped_by_item.length})</h3>
              <button 
                onClick={() => setShowAllModal(false)}
                style={{
                  padding: '5px 15px',
                  background: '#f0f0f0',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>
            
            {details.grouped_by_item.map((item, idx) => (
              <div key={idx} style={{ marginBottom: 10, border: '1px solid #e8e8e8', borderRadius: 4 }}>
                <div 
                  onClick={() => toggleItem(item.item_name)}
                  style={{
                    padding: 10,
                    background: '#fafafa',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ fontSize: 13 }}>
                    <strong>{item.item_name}</strong>
                    <span style={{ marginLeft: 10, color: '#666' }}>({item.count} outliers)</span>
                  </div>
                  <span>{expandedItems[item.item_name] ? '▼' : '▶'}</span>
                </div>
                {expandedItems[item.item_name] && (
                  <div style={{ padding: 10, fontSize: 12 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 8 }}>
                      <div><strong>Min:</strong> {item.min_value.toFixed(2)}</div>
                      <div><strong>Max:</strong> {item.max_value.toFixed(2)}</div>
                      <div><strong>Mean:</strong> {item.mean_value.toFixed(2)}</div>
                      <div><strong>Max Z-Score:</strong> {item.max_z_score.toFixed(2)}</div>
                    </div>
                    <div><strong>Dates:</strong> {item.dates.join(', ')}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DatasetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dataset, setDataset] = useState(null);
  const [preview, setPreview] = useState(null);
  const [quality, setQuality] = useState(null);
  const [activeTab, setActiveTab] = useState('preview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dsRes, previewRes, qualityRes] = await Promise.all([
        api.getDataset(id),
        api.getDataPreview(id, 1, 50),
        api.getDataQuality(id)
      ]);
      setDataset(dsRes.data);
      setPreview(previewRes.data);
      setQuality(qualityRes.data);
    } catch (err) {
      console.error('Failed to load data:', err);
      alert('Failed to load dataset: ' + err.message);
    }
    setLoading(false);
  };

  const getQualityColor = (score) => {
    if (score >= 90) return '#52c41a';
    if (score >= 70) return '#faad14';
    return '#ff4d4f';
  };

  const getSeverityColor = (severity) => {
    if (severity === 'high') return '#ff4d4f';
    if (severity === 'medium') return '#faad14';
    return '#1890ff';
  };

  if (loading) return <div className="container">Loading...</div>;
  if (!dataset) return <div className="container">Dataset not found</div>;

  return (
    <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 20 }}>      
      {/* Main Content */}
      <div>
      {/* Header */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>{dataset.name}</h1>
            <p style={{ color: '#666', margin: '5px 0' }}>{dataset.description || 'No description'}</p>
            <p style={{ fontSize: 13, color: '#999' }}>
              Uploaded: {new Date(dataset.created_at).toLocaleDateString()}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button 
              className="btn btn-primary"
              onClick={() => navigate(`/chart-builder/${id}`)}
            >
              📊 Build Chart
            </button>
            <button 
              className="btn"
              onClick={() => navigate('/')}
            >
              ← Back
            </button>
          </div>
        </div>
      </div>

      {/* Quality Score Card */}
      {quality && quality.statistics && (
        <div className="card" style={{ background: 'linear-gradient(135deg, var(--frbsf-navy) 0%, #002952 100%)', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: 0, color: 'white' }}>Data Quality Score</h3>
              <p style={{ fontSize: 48, fontWeight: 'bold', margin: '10px 0' }}>
                {quality.quality_score}/100
              </p>
              <p style={{ opacity: 0.9 }}>
                {quality.issues?.length || 0} issue{(quality.issues?.length || 0) !== 1 ? 's' : ''} found
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 14, opacity: 0.9 }}>
                <div>📊 {quality.statistics.total_rows.toLocaleString()} rows</div>
                <div>📁 {quality.statistics.total_items} items</div>
                <div>✓ {quality.statistics.completeness.toFixed(1)}% complete</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="card">
        <div style={{ borderBottom: '2px solid #f0f0f0', marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 20 }}>
            <button
              onClick={() => setActiveTab('preview')}
              style={{
                padding: '10px 20px',
                border: 'none',
                background: 'none',
                borderBottom: activeTab === 'preview' ? '3px solid #1890ff' : 'none',
                color: activeTab === 'preview' ? '#1890ff' : '#666',
                fontWeight: activeTab === 'preview' ? 'bold' : 'normal',
                cursor: 'pointer'
              }}
            >
              📊 Data Preview
            </button>
            <button
              onClick={() => setActiveTab('quality')}
              style={{
                padding: '10px 20px',
                border: 'none',
                background: 'none',
                borderBottom: activeTab === 'quality' ? '3px solid #1890ff' : 'none',
                color: activeTab === 'quality' ? '#1890ff' : '#666',
                fontWeight: activeTab === 'quality' ? 'bold' : 'normal',
                cursor: 'pointer'
              }}
            >
              🔍 Quality Issues
            </button>
            <button
              onClick={() => setActiveTab('statistics')}
              style={{
                padding: '10px 20px',
                border: 'none',
                background: 'none',
                borderBottom: activeTab === 'statistics' ? '3px solid #1890ff' : 'none',
                color: activeTab === 'statistics' ? '#1890ff' : '#666',
                fontWeight: activeTab === 'statistics' ? 'bold' : 'normal',
                cursor: 'pointer'
              }}
            >
              📈 Statistics
            </button>
          </div>
        </div>

        {/* Data Preview Tab */}
        {activeTab === 'preview' && preview && (
          <div>
            <div style={{ marginBottom: 15, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Data Preview</h3>
              <span style={{ color: '#666', fontSize: 13 }}>
                Showing {preview.data.length} of {preview.pagination.total.toLocaleString()} rows
              </span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#f5f5f5', borderBottom: '2px solid #e8e8e8' }}>
                    <th style={{ padding: 10, textAlign: 'left' }}>Date</th>
                    <th style={{ padding: 10, textAlign: 'left' }}>Item</th>
                    <th style={{ padding: 10, textAlign: 'right' }}>Value</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.data.map((row, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: 10 }}>{row.date}</td>
                      <td style={{ padding: 10 }}>{row.item_name}</td>
                      <td style={{ padding: 10, textAlign: 'right' }}>
                        {row.value !== null ? row.value.toFixed(2) : <span style={{ color: '#ff4d4f' }}>NULL</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Quality Issues Tab */}
        {activeTab === 'quality' && quality && quality.issues && (
          <div>
            <h3>Quality Issues</h3>
            {quality.issues.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
                {quality.issues.map((issue, idx) => (
                  <div 
                    key={idx}
                    style={{
                      padding: 15,
                      border: `2px solid ${getSeverityColor(issue.severity)}`,
                      borderRadius: 6,
                      background: `${getSeverityColor(issue.severity)}10`
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: 12,
                            background: getSeverityColor(issue.severity),
                            color: 'white',
                            fontSize: 11,
                            fontWeight: 'bold',
                            textTransform: 'uppercase'
                          }}>
                            {issue.severity}
                          </span>
                          <span style={{ fontWeight: 'bold', fontSize: 15 }}>
                            {issue.type.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <p style={{ margin: '5px 0', fontSize: 14 }}>{issue.message}</p>
                        
                        {/* Show outlier details if available */}
                        {issue.type === 'outliers' && issue.details && (
                          <OutlierDetails details={issue.details} />
                        )}
                      </div>
                      <span style={{
                        fontSize: 24,
                        fontWeight: 'bold',
                        color: getSeverityColor(issue.severity)
                      }}>
                        {issue.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: 40, color: '#52c41a' }}>
                <div style={{ fontSize: 48 }}>✓</div>
                <h3>No Issues Found!</h3>
                <p>Your data quality is excellent.</p>
              </div>
            )}
          </div>
        )}

        {/* Statistics Tab */}
        {activeTab === 'statistics' && quality && quality.statistics && (
          <div>
            <h3>Dataset Statistics</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 20 }}>
              <div style={{ padding: 20, background: '#f5f5f5', borderRadius: 6 }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#666' }}>Data Size</h4>
                <p style={{ fontSize: 24, fontWeight: 'bold', margin: 0 }}>
                  {quality.statistics.total_rows.toLocaleString()}
                </p>
                <p style={{ fontSize: 13, color: '#999', margin: '5px 0 0 0' }}>Total Rows</p>
              </div>
              
              <div style={{ padding: 20, background: '#f5f5f5', borderRadius: 6 }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#666' }}>Items</h4>
                <p style={{ fontSize: 24, fontWeight: 'bold', margin: 0 }}>
                  {quality.statistics.total_items}
                </p>
                <p style={{ fontSize: 13, color: '#999', margin: '5px 0 0 0' }}>Unique Items</p>
              </div>
              
              <div style={{ padding: 20, background: '#f5f5f5', borderRadius: 6 }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#666' }}>Date Range</h4>
                <p style={{ fontSize: 14, fontWeight: 'bold', margin: 0 }}>
                  {quality.statistics.date_range?.min || 'N/A'}
                </p>
                <p style={{ fontSize: 14, fontWeight: 'bold', margin: '5px 0' }}>to</p>
                <p style={{ fontSize: 14, fontWeight: 'bold', margin: 0 }}>
                  {quality.statistics.date_range?.max || 'N/A'}
                </p>
              </div>
              
              <div style={{ padding: 20, background: '#f5f5f5', borderRadius: 6 }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#666' }}>Completeness</h4>
                <p style={{ fontSize: 24, fontWeight: 'bold', margin: 0 }}>
                  {quality.statistics.completeness.toFixed(1)}%
                </p>
                <p style={{ fontSize: 13, color: '#999', margin: '5px 0 0 0' }}>Data Complete</p>
              </div>
            </div>
            
            {quality.statistics.value_stats && (
              <>
                <h4 style={{ marginTop: 30 }}>Value Statistics</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 15 }}>
                  <div style={{ padding: 15, background: '#e6f7ff', borderRadius: 6 }}>
                    <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Minimum</p>
                    <p style={{ fontSize: 20, fontWeight: 'bold', margin: '5px 0 0 0' }}>
                      {quality.statistics.value_stats.min?.toFixed(2) || 'N/A'}
                    </p>
                  </div>
                  <div style={{ padding: 15, background: '#e6f7ff', borderRadius: 6 }}>
                    <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Maximum</p>
                    <p style={{ fontSize: 20, fontWeight: 'bold', margin: '5px 0 0 0' }}>
                      {quality.statistics.value_stats.max?.toFixed(2) || 'N/A'}
                    </p>
                  </div>
                  <div style={{ padding: 15, background: '#e6f7ff', borderRadius: 6 }}>
                    <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Mean</p>
                    <p style={{ fontSize: 20, fontWeight: 'bold', margin: '5px 0 0 0' }}>
                      {quality.statistics.value_stats.mean?.toFixed(2) || 'N/A'}
                    </p>
                  </div>
                  <div style={{ padding: 15, background: '#e6f7ff', borderRadius: 6 }}>
                    <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Median</p>
                    <p style={{ fontSize: 20, fontWeight: 'bold', margin: '5px 0 0 0' }}>
                      {quality.statistics.value_stats.median?.toFixed(2) || 'N/A'}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
      </div>
      
      {/* Data Chatbot Panel */}
      <div style={{ position: 'sticky', top: 20, height: 'fit-content' }}>
        <DataChatbot 
          datasetId={id} 
          onDataUpdated={loadData}
          onSwitchTab={(tab) => setActiveTab(tab)}
        />
      </div>
    </div>
  );
}
