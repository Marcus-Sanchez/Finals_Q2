import React, { useState } from 'react';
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
}