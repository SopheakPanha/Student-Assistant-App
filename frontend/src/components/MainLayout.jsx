import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const THEME_KEY = 'smart-student-assistant-theme';

function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="eyebrow">Student productivity</p>
          <h1>Smart Student Assistant</h1>
          <p className="muted">Stay on top of coursework, deadlines, and what to do next.</p>
        </div>

        <nav className="nav-links">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/focus">Focus Mode</NavLink>
          <NavLink to="/tasks">Tasks</NavLink>
        </nav>

        <div className="sidebar-tools">
          <button
            className="ghost-button full-width"
            type="button"
            onClick={() => setTheme((current) => (current === 'light' ? 'dark' : 'light'))}
          >
            {theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          </button>
        </div>

        <div className="sidebar-footer">
          <div>
            <p className="sidebar-user">{user?.name}</p>
            <p className="muted small">{user?.email}</p>
          </div>
          <button className="secondary-button full-width" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
