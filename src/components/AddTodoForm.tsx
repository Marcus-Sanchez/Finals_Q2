import React, { useState } from 'react';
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
}