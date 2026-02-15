import { useState } from 'react';

export default function VerticalLineAnnotation({ 
  annotations, 
  onAdd, 
  onUpdate, 
  onDelete 
}) {
  const [editingId, setEditingId] = useState(null);

  return (
    <div style={{ marginTop: 15, padding: 12, background: '#f0f5ff', borderRadius: 6, border: '1px solid #adc6ff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <h4 style={{ margin: 0, color: '#1d39c4', fontSize: 14 }}>📍 Vertical Line Annotations</h4>
        <button 
          onClick={onAdd}
          style={{
            padding: '6px 12px',
            background: '#1890ff',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 'bold'
          }}
        >
          + Add Line
        </button>
      </div>
      
      {annotations.length === 0 ? (
        <p style={{ fontSize: 12, color: '#666', margin: 0 }}>
          Click chart to add vertical line annotations at specific dates
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {annotations.map(ann => (
            <div key={ann.id} style={{ 
              display: 'flex', 
              gap: 8, 
              alignItems: 'center',
              padding: 8,
              background: 'white',
              borderRadius: 4,
              border: '1px solid #d9d9d9'
            }}>
              <input
                type="text"
                value={ann.date || ''}
                onChange={(e) => onUpdate(ann.id, { date: e.target.value })}
                placeholder="Date (e.g., 2023-01)"
                style={{ flex: 1, padding: 6, fontSize: 12, border: '1px solid #d9d9d9', borderRadius: 3 }}
              />
              <input
                type="text"
                value={ann.label || ''}
                onChange={(e) => onUpdate(ann.id, { label: e.target.value })}
                placeholder="Label"
                style={{ flex: 2, padding: 6, fontSize: 12, border: '1px solid #d9d9d9', borderRadius: 3 }}
              />
              <input
                type="color"
                value={ann.color || '#ff4d4f'}
                onChange={(e) => onUpdate(ann.id, { color: e.target.value })}
                style={{ width: 40, height: 30, cursor: 'pointer', border: '1px solid #d9d9d9', borderRadius: 3 }}
              />
              <select
                value={ann.lineStyle || 'solid'}
                onChange={(e) => onUpdate(ann.id, { lineStyle: e.target.value })}
                style={{ padding: 6, fontSize: 12, border: '1px solid #d9d9d9', borderRadius: 3 }}
              >
                <option value="solid">Solid</option>
                <option value="dashed">Dashed</option>
                <option value="dotted">Dotted</option>
              </select>
              <button
                onClick={() => onDelete(ann.id)}
                style={{
                  padding: '6px 10px',
                  background: '#ff4d4f',
                  color: 'white',
                  border: 'none',
                  borderRadius: 3,
                  cursor: 'pointer',
                  fontSize: 12
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
