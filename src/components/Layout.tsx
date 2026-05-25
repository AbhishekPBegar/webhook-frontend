import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LiveLog } from './LiveLog';

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <header className="header">
        <div className="brand">Webhook Platform</div>
        <nav>
          <Link to="/subscriptions">Subscriptions</Link>
          <Link to="/events">Events</Link>
        </nav>
        <div className="user-bar">
          <span>{user?.email}</span>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>
      <div className="main-layout">
        <main className="content">
          <Outlet />
        </main>
        <LiveLog />
      </div>
    </div>
  );
}
