import React, { useContext } from 'react';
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

export default App;