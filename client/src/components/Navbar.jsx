import { useNavigate, useLocation } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isHiw = location.pathname === '/how-it-works';

  return (
    <header className="navbar">
      <button className="navbar-brand" onClick={() => navigate('/')}>
        <span className="brand-icon">⚙</span>
        <span className="brand-name">InternSim</span>
        <span className="brand-tag">beta</span>
      </button>

      <nav className="navbar-center">
        <button
          className={`navbar-tab-main${isHiw ? ' navbar-tab-main--active' : ''}`}
          onClick={() => navigate('/how-it-works')}
        >
          How Professional Ticketing Works
        </button>
      </nav>

      <nav className="navbar-links">
        {!isHome && user && (
          <button className="btn-link navbar-back" onClick={() => navigate('/')}>
            ← Dashboard
          </button>
        )}
        {user ? (
          <div className="navbar-user">
            <span className="navbar-username">{user.username}</span>
            <button className="btn btn-ghost btn-sm" onClick={onLogout}>
              Log out
            </button>
          </div>
        ) : (
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/login')}>
            Sign In
          </button>
        )}
      </nav>
    </header>
  );
}
