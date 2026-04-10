import React, { useState } from 'react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const [isOpen, setIsOpen] = useState(true);

  const menuItems = [
    { id: 'home', label: 'Home', icon: '🏠' },
    { id: 'predict', label: 'Predict', icon: '🔍' },
    { id: 'train', label: 'Train', icon: '🎓' },
    { id: 'results', label: 'Results', icon: '📊' },
    { id: 'about', label: 'About', icon: 'ℹ️' }
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-toggle">
        <button onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? '⬅️' : '➡️'}
        </button>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <button
            key={item.id}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span className="icon">{item.icon}</span>
            {isOpen && <span className="label">{item.label}</span>}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
