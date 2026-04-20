import React, { createContext, useState, useEffect, ReactNode } from 'react';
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
      const response = await fetch(`${API_URL}/${id}`, {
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
      const response = await fetch(`${API_URL}/${id}`, {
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
}