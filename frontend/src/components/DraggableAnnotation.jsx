import { useState, useRef, useEffect } from 'react';

export default function DraggableAnnotation({ id, initialText = '', initialPosition = { x: 100, y: 100 }, onUpdate, onDelete }) {
  const [pos, setPos] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [text, setText] = useState(initialText);
  const [isEditing, setIsEditing] = useState(false);
  const [showToolbar, setShowToolbar] = useState(false);
  
  // Formatting options
  const [fontSize, setFontSize] = useState(14);
  const [fontColor, setFontColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#fffbe6');
  const [borderColor, setBorderColor] = useState('#faad14');
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isBullet, setIsBullet] = useState(false);
  
  const annotationRef = useRef(null);

  const handleMouseDown = (e) => {
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'BUTTON') {
      return;
    }
    setIsDragging(true);
    setDragStart({
      x: e.clientX - pos.x,
      y: e.clientY - pos.y
    });
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging) {
        const newPos = {
          x: e.clientX - dragStart.x,
          y: e.clientY - dragStart.y
        };
        setPos(newPos);
        onUpdate && onUpdate(id, { position: newPos });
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
  }, [isDragging, dragStart, id, onUpdate]);

  const handleTextChange = (newText) => {
    setText(newText);
    onUpdate && onUpdate(id, { text: newText });
  };

  const formatText = (txt) => {
    if (!isBullet) return txt;
    return txt.split('\n').map(line => line.trim() ? `• ${line}` : line).join('\n');
  };

  return (
    <div
      ref={annotationRef}
      onMouseDown={handleMouseDown}
      onMouseEnter={() => setShowToolbar(true)}
      onMouseLeave={() => !isEditing && setShowToolbar(false)}
      style={{
        position: 'absolute',
        left: pos.x,
        top: pos.y,
        backgroundColor: bgColor,
        border: `2px solid ${borderColor}`,
        borderRadius: 4,
        padding: 8,
        boxShadow: isDragging ? `0 4px 12px ${borderColor}66` : `0 2px 8px ${borderColor}4D`,
        cursor: isDragging ? 'grabbing' : 'grab',
        zIndex: 1001,
        userSelect: 'none',
        minWidth: 150,
        maxWidth: 400,
        transition: isDragging ? 'none' : 'box-shadow 0.2s'
      }}
    >
      {/* Toolbar */}
      {showToolbar && (
        <div style={{
          display: 'flex',
          gap: 4,
          marginBottom: 6,
          padding: 4,
          background: 'rgba(255, 255, 255, 0.9)',
          borderRadius: 3,
          flexWrap: 'wrap',
          alignItems: 'center'
        }}>
          <input
            type="number"
            value={fontSize}
            onChange={(e) => setFontSize(parseInt(e.target.value))}
            style={{ width: 45, padding: 2, fontSize: 11 }}
            min="8"
            max="32"
            title="Font Size"
          />
          <input
            type="color"
            value={fontColor}
            onChange={(e) => setFontColor(e.target.value)}
            style={{ width: 30, height: 24, cursor: 'pointer', border: 'none' }}
            title="Text Color"
          />
          <input
            type="color"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
            style={{ width: 30, height: 24, cursor: 'pointer', border: 'none' }}
            title="Background Color"
          />
          <input
            type="color"
            value={borderColor}
            onChange={(e) => setBorderColor(e.target.value)}
            style={{ width: 30, height: 24, cursor: 'pointer', border: 'none' }}
            title="Border Color"
          />
          <button
            onClick={() => setIsBold(!isBold)}
            style={{
              padding: '2px 6px',
              fontSize: 12,
              fontWeight: 'bold',
              background: isBold ? '#1890ff' : '#fff',
              color: isBold ? '#fff' : '#000',
              border: '1px solid #d9d9d9',
              borderRadius: 2,
              cursor: 'pointer'
            }}
            title="Bold"
          >
            B
          </button>
          <button
            onClick={() => setIsItalic(!isItalic)}
            style={{
              padding: '2px 6px',
              fontSize: 12,
              fontStyle: 'italic',
              background: isItalic ? '#1890ff' : '#fff',
              color: isItalic ? '#fff' : '#000',
              border: '1px solid #d9d9d9',
              borderRadius: 2,
              cursor: 'pointer'
            }}
            title="Italic"
          >
            I
          </button>
          <button
            onClick={() => setIsBullet(!isBullet)}
            style={{
              padding: '2px 6px',
              fontSize: 12,
              background: isBullet ? '#1890ff' : '#fff',
              color: isBullet ? '#fff' : '#000',
              border: '1px solid #d9d9d9',
              borderRadius: 2,
              cursor: 'pointer'
            }}
            title="Bullet Points"
          >
            •
          </button>
          <button
            onClick={() => onDelete && onDelete(id)}
            style={{
              padding: '2px 6px',
              fontSize: 12,
              background: '#ff4d4f',
              color: '#fff',
              border: 'none',
              borderRadius: 2,
              cursor: 'pointer',
              marginLeft: 'auto'
            }}
            title="Delete"
          >
            ×
          </button>
        </div>
      )}

      {/* Drag Handle */}
      <div style={{ fontSize: 9, color: '#999', marginBottom: 4, textAlign: 'center', cursor: 'grab' }}>
        ⋮⋮ Drag to move
      </div>

      {/* Text Content */}
      {isEditing ? (
        <textarea
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={() => setIsEditing(false)}
          autoFocus
          style={{
            width: '100%',
            minHeight: 60,
            padding: 4,
            fontSize: fontSize,
            color: fontColor,
            fontWeight: isBold ? 'bold' : 'normal',
            fontStyle: isItalic ? 'italic' : 'normal',
            border: '1px solid #d9d9d9',
            borderRadius: 2,
            resize: 'vertical',
            fontFamily: 'inherit',
            backgroundColor: 'transparent'
          }}
        />
      ) : (
        <div
          onClick={() => setIsEditing(true)}
          style={{
            fontSize: fontSize,
            color: fontColor,
            fontWeight: isBold ? 'bold' : 'normal',
            fontStyle: isItalic ? 'italic' : 'normal',
            whiteSpace: 'pre-wrap',
            cursor: 'text',
            minHeight: 20,
            padding: 4
          }}
        >
          {text || 'Click to add note...'}
        </div>
      )}
    </div>
  );
}
