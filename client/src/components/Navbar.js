import React from 'react';

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <span className="navbar-logo-icon">💡</span>
          <div>
            <h1 className="navbar-title">AI Code Explainer</h1>
            <p className="navbar-subtitle">Master any snippet line by line with Gemini AI</p>
          </div>
        </div>

        <div className="navbar-badge">
          <span className="pulse-dot"></span>
          <span>Powered by Gemini 1.5</span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
