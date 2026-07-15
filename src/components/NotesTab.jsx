import { useState, useEffect, useCallback } from 'react';
import localforage from 'localforage';
import { Plus, Trash2, ChevronLeft, Wand2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
export default function NotesTab() {
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    localforage.getItem('notes').then((savedNotes) => {
      if (savedNotes) setNotes(savedNotes);
    });
  }, []);

  const saveNotes = (newNotes) => {
    setNotes(newNotes);
    localforage.setItem('notes', newNotes);
  };

  const createNote = () => {
    const newNote = {
      id: Date.now().toString(),
      title: '',
      content: '',
      lastModified: Date.now(),
    };
    setActiveNote(newNote);
  };

  const updateActiveNote = (field, value) => {
    setActiveNote({ ...activeNote, [field]: value, lastModified: Date.now() });
    if (field === 'content') {
      setAiSuggestion(null); // Clear suggestion on new input
    }
  };

  useEffect(() => {
    if (!activeNote || !activeNote.content.trim()) return;

    const timer = setTimeout(async () => {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) return; // Silent fail if no API key is provided
      
      setIsAiLoading(true);
      try {
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `Autocorrect the following text and suggest relevant emojis. Return ONLY the corrected text with emojis and no other explanation or markdown formatting: "${activeNote.content}"`
        });
        
        if (response && response.text && response.text.trim() !== activeNote.content.trim()) {
           setAiSuggestion(response.text.trim());
        }
      } catch (err) {
        console.error('AI Error:', err);
      } finally {
        setIsAiLoading(false);
      }
    }, 1500); // 1.5s debounce

    return () => clearTimeout(timer);
  }, [activeNote?.content]);

  const saveActiveNote = () => {
    if (!activeNote.title.trim() && !activeNote.content.trim()) {
      setActiveNote(null);
      return;
    }
    const existingIndex = notes.findIndex(n => n.id === activeNote.id);
    let newNotes = [...notes];
    if (existingIndex >= 0) {
      newNotes[existingIndex] = activeNote;
    } else {
      newNotes.unshift(activeNote);
    }
    saveNotes(newNotes);
    setActiveNote(null);
  };

  const deleteNote = (id, e) => {
    e.stopPropagation();
    const newNotes = notes.filter(n => n.id !== id);
    saveNotes(newNotes);
  };

  if (activeNote) {
    return (
      <div className="tab-container" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
          <button onClick={saveActiveNote} style={{ padding: '8px', background: 'transparent' }} title="Back">
            <ChevronLeft size={24} />
          </button>
          <input 
            type="text" 
            placeholder="Note Title" 
            value={activeNote.title}
            onChange={e => updateActiveNote('title', e.target.value)}
            style={{ flex: 1, fontSize: '1.2rem', fontWeight: 600, background: 'transparent', border: 'none', padding: 0 }}
          />
          <button onClick={saveActiveNote} style={{ padding: '8px 16px', background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 500 }}>
            Save
          </button>
        </div>
        <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <textarea 
            placeholder="Start typing..." 
            value={activeNote.content}
            onChange={e => updateActiveNote('content', e.target.value)}
            style={{ flex: 1, resize: 'none', background: 'transparent', border: 'none', padding: 0, fontSize: '1rem' }}
          />
          {aiSuggestion && (
            <div style={{
              position: 'absolute', bottom: '1rem', right: '1rem',
              background: 'var(--accent-color)', color: 'white',
              padding: '0.75rem 1rem', borderRadius: '12px',
              display: 'flex', gap: '0.5rem', alignItems: 'center',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)', cursor: 'pointer',
              maxWidth: 'calc(100% - 2rem)'
            }} onClick={() => {
              updateActiveNote('content', aiSuggestion);
              setAiSuggestion(null);
            }}>
              <Wand2 size={16} />
              <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>AI Suggestion (Click to apply)</span>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{aiSuggestion}</span>
              </div>
            </div>
          )}
          {isAiLoading && !aiSuggestion && (
            <div style={{ position: 'absolute', bottom: '1rem', right: '1rem', opacity: 0.5 }}>
              <Wand2 size={16} className="spin-animation" />
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="tab-container relative">
      {notes.length === 0 ? (
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
          <p>No notes yet. Create one!</p>
        </div>
      ) : (
        notes.map(note => (
          <div key={note.id} className="card" onClick={() => setActiveNote(note)} style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ marginBottom: '0.5rem' }}>{note.title || 'Untitled'}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {note.content || 'Empty note'}
              </p>
            </div>
            <button onClick={(e) => deleteNote(note.id, e)} style={{ background: 'transparent', color: '#ef4444', padding: '8px' }}>
              <Trash2 size={20} />
            </button>
          </div>
        ))
      )}
      <button className="floating-action" onClick={createNote}>
        <Plus size={24} />
      </button>
    </div>
  );
}
