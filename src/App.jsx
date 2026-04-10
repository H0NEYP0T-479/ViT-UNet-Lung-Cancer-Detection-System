import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Home    from './pages/Home'
import Predict from './pages/Predict'
import Train   from './pages/Train'
import About   from './pages/About'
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
            <Route path="/train"   element={<Train />} />
            <Route path="/about"   element={<About />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

function Sidebar() {
  const links = [
    { to: '/',        label: 'Dashboard', icon: '⬡' },
    { to: '/predict', label: 'Predict',   icon: '◎' },
    { to: '/train',   label: 'Train',     icon: '▲' },
    { to: '/about',   label: 'About',     icon: '◇' },
  ]
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-icon">✦</span>
        <span className="brand-text">LungAI</span>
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
      <div className="sidebar-footer">
        <span className="status-dot" />
        <span className="status-text">API Online</span>
      </div>
    </aside>
  )
}