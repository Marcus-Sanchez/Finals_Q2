import React, { useState, useEffect } from 'react';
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
}