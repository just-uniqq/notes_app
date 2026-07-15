import { useState, useEffect, useRef } from 'react';
import localforage from 'localforage';
import { ReactSketchCanvas } from 'react-sketch-canvas';
import { Trash2, Download, Eraser, PenTool } from 'lucide-react';

export default function DrawTab() {
  const canvasRef = useRef(null);
  const [isEraser, setIsEraser] = useState(false);
  const [strokeColor, setStrokeColor] = useState('#ffffff');
  const [drawings, setDrawings] = useState([]);
  const [activeDrawing, setActiveDrawing] = useState(null);

  useEffect(() => {
    localforage.getItem('drawings').then((saved) => {
      if (saved) setDrawings(saved);
    });
  }, []);

  const saveDrawings = (newDrawings) => {
    setDrawings(newDrawings);
    localforage.setItem('drawings', newDrawings);
  };

  const createNewDrawing = () => {
    setActiveDrawing({
      id: Date.now().toString(),
      data: null,
      timestamp: Date.now()
    });
  };

  const saveActiveDrawing = async () => {
    if (!canvasRef.current) return;
    try {
      const data = await canvasRef.current.exportImage("png");
      const updatedDrawing = { ...activeDrawing, data };
      
      const existingIndex = drawings.findIndex(d => d.id === activeDrawing.id);
      let newDrawings = [...drawings];
      if (existingIndex >= 0) {
        newDrawings[existingIndex] = updatedDrawing;
      } else {
        newDrawings.unshift(updatedDrawing);
      }
      saveDrawings(newDrawings);
      setActiveDrawing(null);
    } catch (e) {
      console.error(e);
      setActiveDrawing(null);
    }
  };

  const deleteDrawing = (id, e) => {
    e.stopPropagation();
    const newDrawings = drawings.filter(d => d.id !== id);
    saveDrawings(newDrawings);
  };

  if (activeDrawing) {
    return (
      <div className="tab-container" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'center' }}>
          <button onClick={saveActiveDrawing}>Save & Close</button>
          <button onClick={() => {
            canvasRef.current.clearCanvas();
          }} style={{ background: 'transparent' }}><Trash2 size={20}/></button>
          
          <div style={{ flex: 1 }} />
          
          <button 
            onClick={() => {
              setIsEraser(false);
              canvasRef.current?.eraseMode(false);
            }} 
            style={{ background: !isEraser ? 'var(--accent-color)' : 'transparent' }}
          >
            <PenTool size={20}/>
          </button>
          <button 
            onClick={() => {
              setIsEraser(true);
              canvasRef.current?.eraseMode(true);
            }} 
            style={{ background: isEraser ? 'var(--accent-color)' : 'transparent' }}
          >
            <Eraser size={20}/>
          </button>
          <input 
            type="color" 
            value={strokeColor}
            onChange={(e) => setStrokeColor(e.target.value)}
            style={{ width: '40px', height: '40px', padding: '0', border: 'none', background: 'transparent', cursor: 'pointer' }}
          />
        </div>
        <div style={{ flex: 1, border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden' }}>
          <ReactSketchCanvas
            ref={canvasRef}
            strokeWidth={4}
            eraserWidth={20}
            strokeColor={strokeColor}
            canvasColor="transparent"
            style={{ border: 'none', width: '100%', height: '100%' }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="tab-container relative">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
        {drawings.map(drawing => (
          <div key={drawing.id} className="card" style={{ padding: '0.5rem', position: 'relative' }}>
            {drawing.data ? (
              <img src={drawing.data} alt="Drawing" style={{ width: '100%', borderRadius: '8px', background: 'rgba(255,255,255,0.05)' }} />
            ) : (
              <div style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Empty</div>
            )}
            <button 
              onClick={(e) => deleteDrawing(drawing.id, e)}
              style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', padding: '4px', background: 'rgba(0,0,0,0.5)' }}
            >
              <Trash2 size={16} color="#ef4444" />
            </button>
          </div>
        ))}
      </div>
      
      <button className="floating-action" onClick={createNewDrawing}>
        <PenTool size={24} />
      </button>
    </div>
  );
}
