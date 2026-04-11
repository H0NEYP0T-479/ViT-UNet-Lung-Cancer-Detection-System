import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Home    from './pages/Home'
import Predict from './pages/Predict'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/"        element={<Home />} />
            <Route path="/predict" element={<Predict />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

function Sidebar() {
  const links = [
    { to: '/',        label: 'Dashboard', icon: '▦' },
    { to: '/predict', label: 'Predict',   icon: '◉' },
  ]
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">🫁</div>
        <div>
          <div className="brand-text">LungAI</div>
          <div className="brand-sub">Detection System</div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {links.map(l => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">{l.icon}</span>
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-divider" />
      <div className="sidebar-footer">
        <div className="status-row">
          <span className="status-dot" />
          <div>
            <div className="status-label">System Online</div>
            <div className="status-value">All Services Active</div>
          </div>
        </div>
      </div>
    </aside>
  )
}