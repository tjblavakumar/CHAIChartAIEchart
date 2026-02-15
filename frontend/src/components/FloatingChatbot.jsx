import { useState, useRef, useEffect } from 'react';

export default function FloatingChatbot({ 
  isOpen, 
  onClose, 
  onSendMessage, 
  messages = [],
  isLoading = false,
  onApplyAction,
  items = [],
  dataset = null
}) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickActions = [
    { label: '📊 Select Data', prompt: 'Help me choose which data indicators to visualize. What should I consider?' },
    { label: '📈 Chart Type', prompt: 'What chart type should I use for my data? Explain the pros and cons.' },
    { label: '🎨 Customize', prompt: 'How can I make my chart more professional and visually appealing?' },
    { label: '❓ How to Use', prompt: 'Explain how to use the Chart Builder step by step.' },
    { label: '💡 Improve Chart', prompt: 'Analyze this chart and suggest improvements.' },
    { label: '✨ Enhance Summary', prompt: 'Generate an insightful executive summary with key trends and implications.' }
  ];

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      right: 20,
      top: 80,
      bottom: 20,
      width: 420,
      backgroundColor: '#fff',
      border: '2px solid #1890ff',
      borderRadius: 8,
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 2000
    }}>
      {/* Header */}
      <div style={{
        padding: 15,
        borderBottom: '1px solid #e8e8e8',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
        color: '#fff',
        borderRadius: '6px 6px 0 0'
      }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16 }}>🤖 Chart AI Assistant</h3>
          <p style={{ margin: '4px 0 0', fontSize: 11, opacity: 0.9 }}>Ask me anything about your chart</p>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'rgba(255, 255, 255, 0.2)',
            border: 'none',
            color: '#fff',
            fontSize: 20,
            cursor: 'pointer',
            width: 30,
            height: 30,
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          ×
        </button>
      </div>

      {/* Quick Actions */}
      <div style={{
        padding: 10,
        borderBottom: '1px solid #e8e8e8',
        background: '#f5f5f5'
      }}>
        <div style={{ fontSize: 11, color: '#666', marginBottom: 6, fontWeight: 'bold' }}>Quick Actions:</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {quickActions.map((action, idx) => (
            <button
              key={idx}
              onClick={() => onSendMessage(action.prompt)}
              disabled={isLoading}
              style={{
                padding: '4px 8px',
                fontSize: 11,
                background: '#fff',
                border: '1px solid #d9d9d9',
                borderRadius: 12,
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.6 : 1
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: 15,
        display: 'flex',
        flexDirection: 'column',
        gap: 12
      }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: '#999', fontSize: 13, marginTop: 20 }}>
            <div style={{ fontSize: 48, marginBottom: 10 }}>👨💼</div>
            <p style={{ fontWeight: 'bold', fontSize: 15, color: '#333' }}>Hi! I'm your AI Chart Assistant</p>
            <p style={{ fontSize: 12, marginBottom: 15 }}>I can help you with:</p>
            <ul style={{ textAlign: 'left', display: 'inline-block', fontSize: 12, lineHeight: 1.8 }}>
              <li>📊 Selecting the right data indicators</li>
              <li>📈 Choosing the best chart type</li>
              <li>🎨 Customizing colors and styles</li>
              <li>💡 Generating executive summaries</li>
              <li>🔍 Analyzing trends and anomalies</li>
              <li>❓ Learning how to use Chart Builder</li>
            </ul>
            <p style={{ fontSize: 11, color: '#666', marginTop: 15, fontStyle: 'italic' }}>Try the quick actions above or ask me anything!</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} style={{
            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '85%'
          }}>
            <div style={{
              padding: 10,
              borderRadius: 8,
              background: msg.role === 'user' ? '#1890ff' : '#f0f0f0',
              color: msg.role === 'user' ? '#fff' : '#000',
              fontSize: 13,
              lineHeight: 1.5
            }}>
              {msg.content}
            </div>

            {/* Action Buttons */}
            {msg.actions && msg.actions.length > 0 && (
              <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {msg.actions.map((action, actionIdx) => (
                  <button
                    key={actionIdx}
                    onClick={() => onApplyAction(action)}
                    style={{
                      padding: '10px 14px',
                      fontSize: 12,
                      background: '#fff',
                      color: '#1890ff',
                      border: '1.5px solid #1890ff',
                      borderRadius: 6,
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      transition: 'all 0.2s ease',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#1890ff';
                      e.currentTarget.style.color = '#fff';
                      e.currentTarget.style.transform = 'translateX(4px)';
                      e.currentTarget.style.boxShadow = '0 2px 6px rgba(24,144,255,0.3)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#fff';
                      e.currentTarget.style.color = '#1890ff';
                      e.currentTarget.style.transform = 'translateX(0)';
                      e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
                    }}
                  >
                    <span style={{ fontSize: 14 }}>→</span>
                    <span>{action.label || action.type || 'Apply'}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div style={{
            alignSelf: 'flex-start',
            padding: 10,
            borderRadius: 8,
            background: '#f0f0f0',
            fontSize: 13
          }}>
            <span style={{ animation: 'pulse 1.5s ease-in-out infinite' }}>Thinking...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: 12,
        borderTop: '1px solid #e8e8e8',
        background: '#fafafa'
      }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about your chart..."
            disabled={isLoading}
            style={{
              flex: 1,
              padding: 10,
              fontSize: 13,
              border: '1px solid #d9d9d9',
              borderRadius: 4,
              resize: 'none',
              height: 60,
              fontFamily: 'inherit'
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            style={{
              padding: '0 20px',
              fontSize: 13,
              background: input.trim() && !isLoading ? '#1890ff' : '#d9d9d9',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
              fontWeight: 'bold'
            }}
          >
            Send
          </button>
        </div>
        <div style={{ fontSize: 10, color: '#999', marginTop: 6 }}>
          Press Enter to send, Shift+Enter for new line
        </div>
      </div>
    </div>
  );
}
