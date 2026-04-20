const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');
const dirs = ['components', 'context', 'hooks', 'pages', 'types'].map(d => path.join(srcDir, d));

dirs.forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const files = {
  'src/types/Todo.ts': `export interface Todo {
  id: number;
  title: string;
  completed: boolean;
}`,

  'src/context/ThemeContext.tsx': `import React, { createContext, useState, useEffect, ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  useEffect(() => {
    document.documentElement.className = \`theme-\${theme}\`;
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}`,

  'src/context/TodoContext.tsx': `import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { Todo } from '../types/Todo';

const API_URL = 'http://localhost:5262/api/todos';

interface TodoContextType {
  todos: Todo[];
  addTodo: (title: string) => Promise<void>;
  updateTodo: (id: number, updatedTodo: Todo) => Promise<void>;
  deleteTodo: (id: number) => Promise<void>;
}

export const TodoContext = createContext<TodoContextType | undefined>(undefined);

export function TodoProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);

  // READ: Fetch all directly from Backend
  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => setTodos(data))
      .catch(err => console.error("Error fetching todos:", err));
  }, []);

  // CREATE: POST to Backend
  const addTodo = async (title: string) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, completed: false })
      });
      if (response.ok) {
        const newTodo = await response.json();
        setTodos(prev => [...prev, newTodo]);
      } else {
        console.error("Failed to add todo");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // UPDATE: PUT to Backend
  const updateTodo = async (id: number, updatedTodo: Todo) => {
    try {
      const response = await fetch(\`\${API_URL}/\${id}\`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTodo)
      });
      if (response.ok) {
        // FIX: Use map() for updates instead of filter() or direct mutation
        setTodos(prev => prev.map(todo => (todo.id === id ? updatedTodo : todo)));
      } else {
        console.error("Failed to update todo");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // DELETE: DELETE to Backend
  const deleteTodo = async (id: number) => {
    try {
      // FIX: Proper delete logic against the API
      const response = await fetch(\`\${API_URL}/\${id}\`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setTodos(prev => prev.filter(todo => todo.id !== id));
      } else {
        console.error("Failed to delete todo");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <TodoContext.Provider value={{ todos, addTodo, updateTodo, deleteTodo }}>
      {children}
    </TodoContext.Provider>
  );
}`,

  'src/hooks/useTodos.ts': `import { useContext } from 'react';
import { TodoContext } from '../context/TodoContext';

export function useTodos() {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodos must be used within a TodoProvider');
  }
  return context;
}`,

  'src/components/AddTodoForm.tsx': `import React, { useState } from 'react';
import { useTodos } from '../hooks/useTodos';

export default function AddTodoForm() {
  const [title, setTitle] = useState('');
  const { addTodo } = useTodos();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() === '') return;
    
    addTodo(title);
    setTitle('');
  };

  return (
    <form onSubmit={handleSubmit} className="add-todo-form">
      <input 
        type="text" 
        value={title} 
        onChange={(e) => setTitle(e.target.value)} 
        placeholder="Enter new to-do..."
        className="form-input"
      />
      <button type="submit" className="btn btn-primary">Add Task</button>
    </form>
  );
}`,

  'src/components/EditTodoModal.tsx': `import React, { useState, useEffect } from 'react';
import { Todo } from '../types/Todo';
import { useTodos } from '../hooks/useTodos';

interface EditTodoModalProps {
  todo: Todo | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function EditTodoModal({ todo, isOpen, onClose }: EditTodoModalProps) {
  const [title, setTitle] = useState(todo?.title || '');
  const { updateTodo } = useTodos();

  useEffect(() => {
    if (todo) setTitle(todo.title);
  }, [todo]);

  if (!isOpen || !todo) return null;

  const handleSave = () => {
    if (title.trim() === '') return;
    updateTodo(todo.id, { ...todo, title });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Edit Todo</h2>
        <input 
          type="text" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
          className="form-input"
          style={{ width: '90%', marginBottom: '1rem' }}
        />
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
          <button onClick={handleSave} className="btn btn-primary">Save Changes</button>
          <button onClick={onClose} className="btn btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  );
}`,

  'src/components/TodoItem.tsx': `import React from 'react';
import { Todo } from '../types/Todo';
import { useTodos } from '../hooks/useTodos';

interface TodoItemProps {
  todo: Todo;
  onEdit: (todo: Todo) => void;
}

export default function TodoItem({ todo, onEdit }: TodoItemProps) {
  const { updateTodo, deleteTodo } = useTodos();

  const toggleComplete = () => {
    updateTodo(todo.id, { ...todo, completed: !todo.completed });
  };

  return (
    <li className="todo-item card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <input 
          type="checkbox" 
          checked={todo.completed} 
          onChange={toggleComplete} 
          className="todo-checkbox"
        />
        <span style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}>
          {todo.title}
        </span>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button onClick={() => onEdit(todo)} className="btn btn-secondary btn-sm">Edit</button>
        <button onClick={() => deleteTodo(todo.id)} className="btn btn-danger btn-sm">Delete</button>
      </div>
    </li>
  );
}`,

  'src/components/TodoList.tsx': `import React, { useState } from 'react';
import { useTodos } from '../hooks/useTodos';
import TodoItem from './TodoItem';
import EditTodoModal from './EditTodoModal';
import { Todo } from '../types/Todo';

export default function TodoList() {
  const { todos } = useTodos();
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  return (
    <div className="todo-list">
      {todos.length === 0 ? (
        <p>No Todos found. Start adding some!</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {todos.map(todo => (
            // FIX: DO NOT use index as key, using todo.id strictly
            <TodoItem key={todo.id} todo={todo} onEdit={(t) => setEditingTodo(t)} />
          ))}
        </ul>
      )}

      <EditTodoModal 
        isOpen={!!editingTodo} 
        todo={editingTodo} 
        onClose={() => setEditingTodo(null)} 
      />
    </div>
  );
}`,

  'src/pages/Home.tsx': `import React from 'react';
import AddTodoForm from '../components/AddTodoForm';
import TodoList from '../components/TodoList';

export default function Home() {
  return (
    <div>
      <h1 className="page-header">Todo List Dashboard</h1>
      <AddTodoForm />
      <TodoList />
    </div>
  );
}`,

  'src/pages/About.tsx': `import React from 'react';

export default function About() {
  return (
    <div>
      <h1 className="page-header">About This App</h1>
      <div className="card">
        <p>This is a beginner-friendly Todo application built for Finals Q2.</p>
        <p>Features include:</p>
        <ul>
          <li>Vite + React + TypeScript</li>
          <li>React Router setup</li>
          <li>Full CRUD connected to a .NET backend</li>
          <li>Context API for state management</li>
          <li>Global themes</li>
        </ul>
      </div>
    </div>
  );
}`,

  'src/App.tsx': `import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';
import { ThemeContext } from './context/ThemeContext';

function App() {
  const themeContext = useContext(ThemeContext);

  return (
    <BrowserRouter>
      <nav>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={themeContext?.toggleTheme}>
          Switch Theme
        </button>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;`,

  'src/main.tsx': `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { ThemeProvider } from './context/ThemeContext'
import { TodoProvider } from './context/TodoContext'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <TodoProvider>
        <App />
      </TodoProvider>
    </ThemeProvider>
  </React.StrictMode>,
)`,

  'src/index.css': `:root, :root.theme-light {
  --bg-color: #f5f5f5;
  --text-color: #333333;
  --nav-bg: #e0e0e0;
  --card-bg: #ffffff;
  --card-border: #dddddd;
  --primary: #007bff;
  --primary-hover: #0056b3;
  --secondary: #6c757d;
  --danger: #dc3545;
}

:root.theme-dark {
  --bg-color: #121212;
  --text-color: #ffffff;
  --nav-bg: #1e1e1e;
  --card-bg: #2a2a2a;
  --card-border: #444444;
  --primary: #bb86fc;
  --primary-hover: #9c64e8;
  --secondary: #555555;
  --danger: #cf6679;
}

body {
  margin: 0;
  font-family: Arial, sans-serif;
  background-color: var(--bg-color);
  color: var(--text-color);
  transition: all 0.3s;
}

nav {
  padding: 1rem 2rem;
  background: var(--nav-bg);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

nav a {
  text-decoration: none;
  color: var(--text-color);
  font-weight: bold;
}

main {
  padding: 2rem;
  max-width: 800px;
  margin: 0 auto;
}

.card {
  background-color: var(--card-bg);
  border: 1px solid var(--card-border);
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.page-header {
  border-bottom: 2px solid var(--card-border);
  padding-bottom: 0.5rem;
  margin-bottom: 1.5rem;
}

.todo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.todo-checkbox {
  transform: scale(1.5);
}

.form-input {
  padding: 0.5rem;
  border: 1px solid var(--card-border);
  background-color: var(--bg-color);
  color: var(--text-color);
  border-radius: 4px;
}

.add-todo-form {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 2rem;
}

.add-todo-form .form-input {
  flex-grow: 1;
}

.btn {
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 4px;
  cursor: pointer;
  color: white;
  transition: opacity 0.2s;
}

.btn:hover {
  opacity: 0.8;
}

.btn-primary { background-color: var(--primary); }
.btn-secondary { background-color: var(--secondary); }
.btn-danger { background-color: var(--danger); }
.btn-sm { padding: 0.4rem 0.8rem; font-size: 0.9rem; }

.modal-overlay {
  position: fixed;
  top: 0; left: 0; width: 100vw; height: 100vh;
  background: rgba(0,0,0,0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10;
}

.modal-content {
  background: var(--card-bg);
  padding: 2rem;
  border-radius: 8px;
  border: 1px solid var(--card-border);
  width: 90%;
  max-width: 400px;
  text-align: center;
}
`
};

for (const [filePath, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(__dirname, filePath), content);
  console.log('Created:', filePath);
}
