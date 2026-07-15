import { useState, useEffect } from 'react';
import localforage from 'localforage';
import { Plus, Trash2, Bell, CheckCircle2, Circle } from 'lucide-react';
import { format, isPast, parseISO } from 'date-fns';

export default function TasksTab() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    // Request notification permission on mount
    if ('Notification' in window && Notification.permission !== 'granted') {
      Notification.requestPermission();
    }

    localforage.getItem('tasks').then((saved) => {
      if (saved) setTasks(saved);
    });
  }, []);

  useEffect(() => {
    // Alarm checker interval
    const interval = setInterval(() => {
      const now = new Date();
      let updated = false;
      const newTasks = tasks.map(task => {
        if (!task.completed && !task.notified && task.dueDateTime) {
          const due = new Date(task.dueDateTime);
          if (isPast(due)) {
            // Trigger Notification
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('Task Reminder', {
                body: task.title,
                icon: '/vite.svg'
              });
            } else {
              alert(`Task Reminder: ${task.title}`);
            }
            updated = true;
            return { ...task, notified: true };
          }
        }
        return task;
      });
      if (updated) saveTasks(newTasks);
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, [tasks]);

  const saveTasks = (newTasks) => {
    setTasks(newTasks);
    localforage.setItem('tasks', newTasks);
  };

  const addTask = () => {
    if (!newTaskTitle.trim()) return;

    let dueDateTime = null;
    if (newTaskDate && newTaskTime) {
      dueDateTime = `${newTaskDate}T${newTaskTime}`;
    }

    const newTask = {
      id: Date.now().toString(),
      title: newTaskTitle,
      dueDateTime,
      completed: false,
      notified: false,
    };

    saveTasks([newTask, ...tasks]);
    setNewTaskTitle('');
    setNewTaskDate('');
    setNewTaskTime('');
    setShowAdd(false);
  };

  const toggleTask = (id) => {
    const newTasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveTasks(newTasks);
  };

  const deleteTask = (id) => {
    const newTasks = tasks.filter(t => t.id !== id);
    saveTasks(newTasks);
  };

  return (
    <div className="tab-container relative">
      {showAdd && (
        <div className="card" style={{ marginBottom: '1rem', background: 'var(--bg-tertiary)' }}>
          <input 
            autoFocus
            type="text" 
            placeholder="Task name" 
            value={newTaskTitle}
            onChange={e => setNewTaskTitle(e.target.value)}
            style={{ marginBottom: '1rem' }}
          />
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input 
              type="date" 
              value={newTaskDate}
              onChange={e => setNewTaskDate(e.target.value)}
            />
            <input 
              type="time" 
              value={newTaskTime}
              onChange={e => setNewTaskTime(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button onClick={() => setShowAdd(false)} style={{ background: 'transparent' }}>Cancel</button>
            <button onClick={addTask} style={{ background: 'var(--accent-color)', color: 'white' }}>Save Task</button>
          </div>
        </div>
      )}

      {tasks.length === 0 && !showAdd ? (
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
          <p>No tasks yet.</p>
        </div>
      ) : (
        tasks.map(task => (
          <div key={task.id} className="card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', opacity: task.completed ? 0.6 : 1 }}>
            <button onClick={() => toggleTask(task.id)} style={{ padding: 0, background: 'transparent' }}>
              {task.completed ? <CheckCircle2 color="var(--accent-color)" /> : <Circle color="var(--text-secondary)" />}
            </button>
            <div style={{ flex: 1 }}>
              <h4 style={{ textDecoration: task.completed ? 'line-through' : 'none', margin: 0 }}>{task.title}</h4>
              {task.dueDateTime && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: task.notified ? '#ef4444' : 'var(--text-secondary)', marginTop: '4px' }}>
                  <Bell size={12} />
                  <span>{format(parseISO(task.dueDateTime), 'MMM d, yyyy h:mm a')}</span>
                </div>
              )}
            </div>
            <button onClick={() => deleteTask(task.id)} style={{ background: 'transparent', color: '#ef4444', padding: '8px' }}>
              <Trash2 size={20} />
            </button>
          </div>
        ))
      )}

      {!showAdd && (
        <button className="floating-action" onClick={() => setShowAdd(true)}>
          <Plus size={24} />
        </button>
      )}
    </div>
  );
}
