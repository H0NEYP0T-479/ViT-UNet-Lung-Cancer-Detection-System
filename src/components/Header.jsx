import React from 'react';

const Header = ({ title = 'Lung Cancer Detection System' }) => {
  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <h1>{title}</h1>
          <p className="subtitle">AI-Powered Medical Imaging Analysis</p>
        </div>
        <nav className="nav">
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/predict">Predict</a></li>
            <li><a href="/train">Train</a></li>
            <li><a href="/about">About</a></li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
