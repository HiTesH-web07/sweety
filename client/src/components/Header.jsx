import { LogOut, Plus } from 'lucide-react';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useReadingActions } from '../ReadingActions.jsx';
import { getUserToday } from '../dates.js';
import Logo from './Logo.jsx';

/** "Asha Rao" becomes "AR". */
function getInitials(name) {
  const words = name.split(/\s+/);
  const letters = words.length > 1 ? [words[0][0], words.at(-1)[0]] : [words[0][0]];
  return letters.join('').toUpperCase();
}

function UserMenu() {
  const { user, logout } = useAuth();
  const [error, setError] = useState('');

  async function handleLogout() {
    try {
      await logout();
    } catch (logoutError) {
      setError(logoutError.message);
    }
  }

  // The browser opens and closes a popover by itself, also with Escape or a click outside.
  return (
    <>
      <button
        type="button"
        className="avatar"
        popoverTarget="user-menu"
        aria-label={`Account of ${user.name}`}
      >
        {getInitials(user.name)}
      </button>
      <div id="user-menu" className="user-menu" popover="auto">
        <p className="user-name">{user.name}</p>
        <p className="user-email">{user.email}</p>
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        <button type="button" className="button-quiet" onClick={handleLogout}>
          <LogOut size={16} aria-hidden="true" />
          Log out
        </button>
      </div>
    </>
  );
}

export default function Header() {
  const { openForm } = useReadingActions();

  return (
    <header className="top-bar">
      <div className="top-bar-inner">
        <Logo />
        <nav className="main-nav" aria-label="Main">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/readings">Readings</NavLink>
          <NavLink to="/reports">Reports</NavLink>
        </nav>
        <div className="top-bar-end">
          <button
            type="button"
            className="button"
            onClick={() => openForm({ date: getUserToday() })}
          >
            <Plus size={18} aria-hidden="true" />
            Add Reading
          </button>
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
