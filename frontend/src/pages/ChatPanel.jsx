import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import { api } from '../services/api';

export default function ChatPanel() {
  const { id } = useParams();
  const [dataset, setDataset] = useState(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    loadDataset();
  }, [id]);

  const loadDataset = async () => {
    const res = await api.getDataset(id);
    setDataset(res.data);
  };

  const handleQuery = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    try {
      const res = await api.queryLLM(id, query);
      setResult(res.data);
    } catch (err) {
      alert('Query failed: ' + err.message);
    }
    setLoading(false);
  };

  if (!dataset) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <div className="card">
        <h1>AI Chat - {dataset.name}</h1>
        <p>Ask questions about your data in natural language</p>
      </div>

      <div className="card">
        <textarea 
          className="input"
          style={{ width: '100%', minHeight: 100, resize: 'vertical' }}
          placeholder="e.g., Show me the trend of Personal consumption expenditures from 2020 to 2024"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <button 
          className="btn btn-primary" 
          style={{ marginTop: 10 }}
          onClick={handleQuery}
          disabled={loading}
        >
          {loading ? 'Processing...' : 'Ask AI'}
        </button>
      </div>

      {result && (
        <>
          <div className="card">
            <h3>Summary</h3>
            <p>{result.summary}</p>
          </div>

          <div className="card">
            <h3>Generated SQL</h3>
            <pre style={{ background: '#f5f5f5', padding: 10, borderRadius: 4, overflow: 'auto' }}>
              {result.sql}
            </pre>
          </div>

          {result.chart_config && (
            <div className="card">
              <h3>Visualization</h3>
              <ReactECharts option={result.chart_config} style={{ height: 500 }} />
            </div>
          )}

          <div className="card">
            <h3>Data ({result.data.length} rows)</h3>
            <div style={{ overflow: 'auto', maxHeight: 300 }}>
              <pre style={{ fontSize: 12 }}>{JSON.stringify(result.data.slice(0, 10), null, 2)}</pre>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
