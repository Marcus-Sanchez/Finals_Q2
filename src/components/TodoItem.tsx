import React from 'react';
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
}