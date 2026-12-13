import { FormEvent, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
    isActive ? 'bg-white/10 text-ivory' : 'text-mute hover:text-ivory'
  }`;

/** Small ticket icon used in the logo. */
function TicketIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z"
        fill="#7C5CFF"
      />
      <path d="M14 7v10" stroke="#0A0714" strokeWidth="1.6" strokeDasharray="2 2" />
    </svg>
  );
}

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  function search(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-night/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
          <TicketIcon />
          stubs
        </Link>

        {user && (
          <form onSubmit={search} role="search" className="ml-2 hidden flex-1 md:block md:max-w-md">
            <input
              className="field !rounded-full !py-2"
              placeholder="Search events by name"
              aria-label="Search events by name"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>
        )}

        <div className="ml-auto flex items-center gap-1">
          {user ? (
            <>
              <NavLink to="/" end className={linkClass}>Events</NavLink>
              <NavLink to="/bookings" className={linkClass}>My bookings</NavLink>
              {user.role === 'ADMIN' && <NavLink to="/admin" className={linkClass}>Manage</NavLink>}
              <span
                title={user.name}
                className="ml-3 flex h-9 w-9 items-center justify-center rounded-full bg-violet font-display text-sm font-extrabold"
              >
                {user.name.charAt(0).toUpperCase()}
              </span>
              <button
                className="btn-ghost ml-2 !px-3.5 !py-1.5"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost !py-1.5">Log in</Link>
              <Link to="/register" className="btn-primary !py-1.5">Sign up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}