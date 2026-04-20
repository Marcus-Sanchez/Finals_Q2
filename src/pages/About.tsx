import React from 'react';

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
}