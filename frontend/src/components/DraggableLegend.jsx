import { useState, useRef, useEffect } from 'react';

export default function DraggableLegend({ items, onToggle, position = { x: 20, y: 60 }, fontSize = 12 }) {
  const [pos, setPos] = useState(position);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const legendRef = useRef(null);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - pos.x,
      y: e.clientY - pos.y
    });
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging) {
        setPos({
          x: e.clientX - dragStart.x,
          y: e.clientY - dragStart.y
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart]);

  return (
    <div
      ref={legendRef}
      onMouseDown={handleMouseDown}
      style={{
        position: 'absolute',
        left: pos.x,
        top: pos.y,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        border: isDragging ? '2px solid #1890ff' : '2px solid #1890ff',
        borderRadius: 4,
        padding: 10,
        boxShadow: isDragging ? '0 4px 12px rgba(24, 144, 255, 0.4)' : '0 2px 8px rgba(24, 144, 255, 0.3)',
        cursor: isDragging ? 'grabbing' : 'grab',
        zIndex: 1000,
        userSelect: 'none',
        minWidth: 120,
        transition: isDragging ? 'none' : 'box-shadow 0.2s'
      }}
    >
      <div style={{ fontSize: 10, color: '#999', marginBottom: 8, textAlign: 'center' }}>
        ⋮⋮ Drag to move
      </div>
      {items.map((item, idx) => (
        <div
          key={idx}
          onClick={() => onToggle && onToggle(item.name)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '4px 0',
            cursor: 'pointer',
            opacity: item.visible === false ? 0.4 : 1,
            fontSize: fontSize
          }}
        >
          <div
            style={{
              width: 20,
              height: 12,
              backgroundColor: item.color,
              border: '1px solid #ddd',
              borderRadius: 2
            }}
          />
          <span>{item.name}</span>
        </div>
      ))}
    </div>
  );
}
