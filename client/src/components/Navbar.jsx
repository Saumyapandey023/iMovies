import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { token, userEmail, role, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const navLinkStyle = ({ isActive }) => ({
    padding: '7px 14px',
    borderRadius: 6,
    textDecoration: 'none',
    fontSize: 14,
    fontWeight: 'bold',
    background: isActive ? '#111827' : 'transparent',
    color: isActive ? '#ffffff' : '#111827',
    border: isActive ? '1px solid #111827' : '1px solid transparent',
  });

  return (
    <header
      style={{
        background: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        padding: '14px 24px',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}
    >
      <div
        style={{
          maxWidth: 1180,
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <Link
          to="/"
          style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: '#111827',
            textDecoration: 'none',
          }}
        >
          IMovies
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <NavLink to="/" style={navLinkStyle}>
            Movies
          </NavLink>

          {token && (
            <NavLink to="/dashboard" style={navLinkStyle}>
              My Dashboard
            </NavLink>
          )}

          {token && role === 'admin' && (
            <NavLink to="/admin" style={navLinkStyle}>
              Admin Movies
            </NavLink>
          )}

          {!token ? (
            <>
              <NavLink to="/login" style={navLinkStyle}>
                Login
              </NavLink>
              <NavLink to="/register" style={navLinkStyle}>
                Register
              </NavLink>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: 8 }}>
              <span style={{ fontSize: 13, color: '#15803d', fontWeight: 'bold' }}>
                {userEmail} ({role.toUpperCase()})
              </span>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  padding: '6px 12px',
                  borderRadius: 6,
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  color: '#111827',
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}