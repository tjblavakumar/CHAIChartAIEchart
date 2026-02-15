import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function DatasetList() {
  const [datasets, setDatasets] = useState([]);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadDatasets();
  }, []);

  const loadDatasets = async () => {
    const res = await api.getDatasets();
    setDatasets(res.data);
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const name = prompt('Dataset name:', file.name.replace(/\.[^/.]+$/, ''));
    if (!name) return;

    setUploading(true);
    try {
      await api.uploadDataset(file, name);
      await loadDatasets();
    } catch (err) {
      alert('Upload failed: ' + err.message);
    }
    setUploading(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this dataset?')) return;
    await api.deleteDataset(id);
    await loadDatasets();
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num || 0);
  };

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0 }}>📊 Datasets</h1>
          <label 
            className="btn" 
            style={{ 
              margin: 0,
              background: 'var(--frbsf-teal)',
              color: 'white',
              fontSize: 15,
              padding: '12px 24px',
              fontWeight: 600,
              cursor: uploading ? 'not-allowed' : 'pointer',
              opacity: uploading ? 0.7 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 2px 8px rgba(0, 163, 224, 0.3)',
              animation: datasets.length === 0 ? 'pulse-upload 2s infinite' : 'none'
            }}
          >
            <span style={{ fontSize: 18 }}>📄</span>
            {uploading ? 'Uploading...' : '+ Upload Dataset'}
            <input type="file" accept=".csv,.xlsx,.xls" onChange={handleUpload} style={{ display: 'none' }} disabled={uploading} />
          </label>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--frbsf-navy)', color: 'white' }}>
              <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: 600, fontSize: 13 }}>Dataset Name</th>
              <th style={{ padding: '14px 16px', textAlign: 'left', fontWeight: 600, fontSize: 13 }}>File</th>
              <th style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 600, fontSize: 13 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {datasets.length === 0 ? (
              <tr>
                <td colSpan="3" style={{ padding: 40, textAlign: 'center', color: '#999' }}>
                  No datasets yet. Upload your first dataset to get started!
                </td>
              </tr>
            ) : (
              datasets.map((ds, idx) => (
                <tr 
                  key={ds.id}
                  style={{
                    background: idx % 2 === 0 ? 'white' : 'var(--frbsf-light-gray)',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#E6F7FF'}
                  onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? 'white' : 'var(--frbsf-light-gray)'}
                >
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 600, color: 'var(--frbsf-navy)', fontSize: 14 }}>{ds.name}</div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontSize: 13, color: '#666' }}>{ds.original_filename}</div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                      <button 
                        className="btn btn-primary"
                        onClick={() => navigate(`/dataset/${ds.id}`)}
                        style={{ fontSize: 12, padding: '6px 12px' }}
                      >
                        View Data
                      </button>
                      <button 
                        className="btn btn-primary"
                        onClick={() => navigate(`/chart-builder/${ds.id}`)}
                        style={{ fontSize: 12, padding: '6px 12px' }}
                      >
                        Build Chart
                      </button>
                      <button 
                        className="btn btn-danger"
                        onClick={() => handleDelete(ds.id)}
                        style={{ fontSize: 18, padding: '6px 12px' }}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <style>{`
        @keyframes pulse-upload {
          0%, 100% { 
            box-shadow: 0 2px 8px rgba(0, 163, 224, 0.3);
            transform: scale(1);
          }
          50% { 
            box-shadow: 0 4px 16px rgba(0, 163, 224, 0.6);
            transform: scale(1.02);
          }
        }
      `}</style>
    </div>
  );
}
