import React from 'react';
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
}