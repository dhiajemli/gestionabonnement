import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Get initials for avatar
  const getInitials = (name) => {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : '??';
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: '📊' },
    { name: 'Membres', path: '/members', icon: '👥' },
    { name: 'Abonnements', path: '/subscriptions', icon: '📋' },
    { name: 'Paiements', path: '/payments', icon: '💰' },
  ];

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Link to="/" className="logo-mark">
            <div className="logo-icon">💪</div>
            <span>Subscribo <span className="gradient-text">TN</span></span>
          </Link>
        </div>
        
        <p className="nav-section-label">Principal</p>
        {navItems.map(item => (
          <Link 
            key={item.path} 
            to={item.path} 
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span> {item.name}
          </Link>
        ))}

        <div className="sidebar-footer">
          <div className="sidebar-user" onClick={handleLogout} title="Cliquer pour se déconnecter">
            <div className="avatar" style={{background: "linear-gradient(135deg,#6d28d9,#9333ea)", width: "38px", height: "38px"}}>
              {getInitials(user?.name)}
            </div>
            <div className="sidebar-user-info">
              <div className="name">{user?.name || 'Administrateur'}</div>
              <div className="role">Gérant — {user?.gym_name || 'Subscribo Club'}</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="dash-layout">
        <header className="topbar">
          <div className="topbar-search">
            <span>🔍</span>
            <input type="text" placeholder="Rechercher..." />
          </div>
          <div className="topbar-actions">
            <div className="icon-btn">🔔<div className="notif-dot"></div></div>
            <div className="avatar" 
              style={{background: "linear-gradient(135deg,#6d28d9,#9333ea)", cursor: "pointer"}}
              onClick={handleLogout}
              title="Déconnexion"
            >
              {getInitials(user?.name)}
            </div>
          </div>
        </header>

        <main className="dash-content">
          <Outlet />
        </main>
      </div>
    </>
  );
}
