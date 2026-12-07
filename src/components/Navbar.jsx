import React from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';

export default function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const catalogueActive = pathname === '/' || pathname.startsWith('/articles');

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          Polytech MERN Blog
        </Link>

        <nav className="navbar-links">
          <NavLink to="/" className={catalogueActive ? 'nav-link active' : 'nav-link'}>
            Catalogue
          </NavLink>

          {user ? (
            <>
              <NavLink to="/nouveau" className="nav-link nav-accent">
                + Publier
              </NavLink>
              <span className="user-pill">
                {user.name} ({user.role})
              </span>
              <button type="button" className="btn-logout" onClick={handleLogout}>
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="nav-link nav-accent">
                Connexion
              </NavLink>
              <NavLink to="/register" className="btn-signup">
                Inscription
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
