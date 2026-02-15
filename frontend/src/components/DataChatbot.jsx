import { useState } from 'react';
import { api } from '../services/api';

export default function DataChatbot({ datasetId, onDataUpdated, onSwitchTab }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  const quickActions = [
    { icon: '📊', label: 'Preview Data', message: 'Show me a preview of the data' },
    { icon: '🔍', label: 'Check Quality', message: 'Check for quality issues' },
    { icon: '📈', label: 'Show Statistics', message: 'Show me the statistics' },
    { icon: '🧹', label: 'Clean Data', message: 'Help me clean the data' },
    { icon: '❓', label: 'Help', message: 'What can you help me with?' }
  ];

  const sendMessage = async (messageText) => {
    const userMessage = { role: 'user', content: messageText };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.chatWithData(datasetId, messageText, messages);
      const assistantMessage = {
        role: 'assistant',
        content: response.data.message,
        actions: response.data.actions || [],
        data: response.data.data
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        actions: []
      }]);
    }
    setLoading(false);
  };

  const handleQuickAction = (action) => {
    sendMessage(action.message);
  };

  const handleSend = () => {
    if (input.trim()) {
      sendMessage(input.trim());
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleAction = async (action) => {
    if (action.type === 'switch_tab') {
      // Switch tab in parent component
      if (onSwitchTab) {
        onSwitchTab(action.value);
      }
      return;
    }
    
    if (['remove_missing', 'fill_forward', 'remove_duplicates'].includes(action.type)) {
      // Preview transformation first
      setLoading(true);
      try {
        const response = await api.previewTransformation(datasetId, action.type);
        setPreviewData({ ...response.data, action: action.type });
        setShowPreview(true);
      } catch (err) {
        alert('Failed to preview transformation: ' + err.message);
      }
      setLoading(false);
    }
  };

  const applyTransformation = async () => {
    setLoading(true);
    setShowPreview(false);
    
    try {
      const response = await api.applyTransformation(datasetId, previewData.action);
      
      // Add success message to chat
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `✅ ${response.data.message}\n\nAffected rows: ${response.data.affected_rows}\nBackup ID: ${response.data.backup_id}`,
        actions: []
      }]);
      
      // Refresh data
      if (onDataUpdated) {
        onDataUpdated();
      }
      
      alert('✅ Transformation applied successfully!');
    } catch (err) {
      alert('Failed to apply transformation: ' + err.message);
    }
    
    setLoading(false);
    setPreviewData(null);
  };

  return (
    <div style={{
      border: '2px solid #1890ff',
      borderRadius: 8,
      background: 'white',
      display: 'flex',
      flexDirection: 'column',
      height: '600px'
    }}>
      {/* Header */}
      <div style={{
        padding: 15,
        borderBottom: '2px solid #1890ff',
        background: 'linear-gradient(135deg, var(--frbsf-navy) 0%, #002952 100%)',
        color: 'white',
        borderRadius: '6px 6px 0 0'
      }}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 24 }}>🤖</span>
          Data Assistant
        </h3>
        <p style={{ margin: '5px 0 0 0', fontSize: 13, opacity: 0.9 }}>
          Ask me about your data quality, cleaning, or transformations
        </p>
      </div>

      {/* Quick Actions */}
      <div style={{
        padding: 15,
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        gap: 10,
        flexWrap: 'wrap'
      }}>
        {quickActions.map((action, idx) => (
          <button
            key={idx}
            onClick={() => handleQuickAction(action)}
            disabled={loading}
            style={{
              padding: '8px 12px',
              border: '1px solid #d9d9d9',
              borderRadius: 4,
              background: 'white',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 0.2s',
              opacity: loading ? 0.5 : 1
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.background = '#f0f0f0';
                e.currentTarget.style.borderColor = '#1890ff';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'white';
              e.currentTarget.style.borderColor = '#d9d9d9';
            }}
          >
            <span>{action.icon}</span>
            <span>{action.label}</span>
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: 15,
        display: 'flex',
        flexDirection: 'column',
        gap: 15
      }}>
        {messages.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#999', padding: 40 }}>
            <div style={{ fontSize: 48, marginBottom: 10 }}>👋</div>
            <h3>Welcome to Data Assistant!</h3>
            <p>I can help you:</p>
            <ul style={{ textAlign: 'left', display: 'inline-block', fontSize: 14 }}>
              <li>Check data quality issues</li>
              <li>Preview your data</li>
              <li>Clean missing values</li>
              <li>Show statistics</li>
              <li>Answer questions about your data</li>
            </ul>
            <p style={{ marginTop: 20, fontSize: 13 }}>
              Click a quick action above or type a message below!
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '80%'
              }}
            >
              <div style={{
                padding: 12,
                borderRadius: 8,
                background: msg.role === 'user' ? '#1890ff' : '#f5f5f5',
                color: msg.role === 'user' ? 'white' : 'black',
                fontSize: 14,
                whiteSpace: 'pre-wrap'
              }}>
                {msg.content}
              </div>
              
              {/* Action Buttons */}
              {msg.actions && msg.actions.length > 0 && (
                <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {msg.actions.map((action, actionIdx) => (
                    <button
                      key={actionIdx}
                      onClick={() => handleAction(action)}
                      style={{
                        padding: '8px 12px',
                        background: '#52c41a',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer',
                        fontSize: 13,
                        fontWeight: 'bold'
                      }}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
        
        {loading && (
          <div style={{ alignSelf: 'flex-start', color: '#999', fontSize: 14 }}>
            <span>Thinking...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{
        padding: 15,
        borderTop: '1px solid #f0f0f0',
        display: 'flex',
        gap: 10
      }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask me anything about your data..."
          disabled={loading}
          style={{
            flex: 1,
            padding: '10px 12px',
            border: '1px solid #d9d9d9',
            borderRadius: 4,
            fontSize: 14,
            outline: 'none'
          }}
          onFocus={(e) => e.currentTarget.style.borderColor = '#1890ff'}
          onBlur={(e) => e.currentTarget.style.borderColor = '#d9d9d9'}
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          style={{
            padding: '10px 20px',
            background: loading || !input.trim() ? '#d9d9d9' : '#1890ff',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
            fontSize: 14,
            fontWeight: 'bold'
          }}
        >
          Send
        </button>
      </div>

      {/* Preview Modal */}
      {showPreview && previewData && (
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
          zIndex: 9999
        }}>
          <div style={{
            background: 'white',
            borderRadius: 8,
            padding: 20,
            maxWidth: 600,
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <h3>Preview Transformation</h3>
            <p style={{ color: '#666' }}>{previewData.message}</p>
            
            <div style={{ margin: '20px 0', padding: 15, background: '#f5f5f5', borderRadius: 4 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
                <div>
                  <strong>Original Count:</strong>
                  <div style={{ fontSize: 24, color: '#1890ff' }}>{previewData.original_count}</div>
                </div>
                <div>
                  <strong>New Count:</strong>
                  <div style={{ fontSize: 24, color: '#52c41a' }}>{previewData.new_count}</div>
                </div>
              </div>
              <div style={{ marginTop: 10, padding: 10, background: '#fff3cd', borderRadius: 4 }}>
                <strong>Affected Rows:</strong> {previewData.affected_rows}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                onClick={() => { setShowPreview(false); setPreviewData(null); }}
                style={{
                  padding: '10px 20px',
                  background: '#d9d9d9',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={applyTransformation}
                style={{
                  padding: '10px 20px',
                  background: '#52c41a',
                  color: 'white',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                ✅ Apply Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
