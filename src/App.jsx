import { useState } from 'react';
import { StickyNote, PenTool, CheckSquare } from 'lucide-react';
import NotesTab from './components/NotesTab';
import DrawTab from './components/DrawTab';
import TasksTab from './components/TasksTab';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('notes');

  const renderTab = () => {
    switch (activeTab) {
      case 'notes': return <NotesTab />;
      case 'draw': return <DrawTab />;
      case 'tasks': return <TasksTab />;
      default: return <NotesTab />;
    }
  };

  return (
    <div className="app-container">
      <header style={{ padding: '1.5rem', paddingBottom: '0' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Notely.</h1>
      </header>
      
      <main className="main-content">
        {renderTab()}
      </main>

      <nav className="bottom-nav glass-panel" style={{ borderRadius: '16px 16px 0 0' }}>
        <button 
          className={`nav-item ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          <StickyNote size={24} />
          <span>Notes</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'draw' ? 'active' : ''}`}
          onClick={() => setActiveTab('draw')}
        >
          <PenTool size={24} />
          <span>Draw</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          <CheckSquare size={24} />
          <span>Tasks</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
