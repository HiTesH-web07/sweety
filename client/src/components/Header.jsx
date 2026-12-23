import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import Logo from './Logo.jsx';

export default function Header() {
  const { user, logout } = useAuth();
  const [error, setError] = useState('');

  async function handleLogout() {
    try {
      await logout();
    } catch (logoutError) {
      setError(logoutError.message);
    }
  }

  return (
    <header className="header">
      <div className="header-inner">
        <Logo />
        <nav className="nav">
          <NavLink to="/" end>
            Logbook
          </NavLink>
          <NavLink to="/history">History</NavLink>
          <NavLink to="/reports">Reports</NavLink>
        </nav>
        <div className="account">
          <span className="account-name">{user.name}</span>
          <button type="button" className="button-plain" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
    </header>
  );
}
