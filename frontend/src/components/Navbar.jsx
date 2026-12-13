import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

export default function Navbar({ cartCount, wishlistCount, currentUser, onLogout }) {
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
    setShowSearch(false);
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-brand-green text-white py-2 small">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span>
            <i className="bi bi-telephone me-1 text-brand-gold"></i> Call Us: +254 712 345 678
          </span>
          <span className="text-center">
            Sign up and <strong className="text-brand-gold">GET 25% OFF</strong> for your first order.{' '}
            {currentUser ? (
              <span className="ms-1 text-brand-gold fw-semibold">
                Hi, {currentUser.full_name.split(' ')[0]}!
              </span>
            ) : (
              <>
                <Link to="/auth?mode=signup" className="text-white text-decoration-underline ms-1">
                  Sign up now
                </Link>
                {' '}|{' '}
                <Link to="/auth" className="text-brand-gold text-decoration-underline">
                  Sign in
                </Link>
              </>
            )}
          </span>
          <div className="d-flex gap-3">
            <a href="#top" className="text-white"><i className="bi bi-facebook"></i></a>
            <a href="#top" className="text-white"><i className="bi bi-twitter-x"></i></a>
            <a href="#top" className="text-white"><i className="bi bi-instagram"></i></a>
            <a href="#top" className="text-white"><i className="bi bi-youtube"></i></a>
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <nav className="navbar navbar-expand-lg bg-white py-3 border-bottom sticky-top">
        <div className="container">
          <Link className="navbar-brand fw-bold text-brand-green d-flex align-items-center gap-2 fs-4" to="/">
            <span
              className="rounded-circle bg-brand-green text-white d-inline-flex align-items-center justify-content-center"
              style={{ width: '34px', height: '34px', fontSize: '1rem' }}
            >
              <i className="bi bi-flower1"></i>
            </span>
            Beauty Hub
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse justify-content-center" id="mainNav">
            <ul className="navbar-nav gap-lg-3 fw-medium small">
              <li className="nav-item">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'text-brand-green fw-bold' : ''}`
                  }
                >
                  Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/shop"
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'text-brand-green fw-bold' : ''}`
                  }
                >
                  Shop
                </NavLink>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/#categories">Categories</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/#products">Products</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/#deals">Deals</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/#about">About Us</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/#blogs">Blogs</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/#socials">Socials</Link>
              </li>
              {currentUser?.is_staff && (
                <li className="nav-item">
                  <NavLink
                    to="/manage"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'text-brand-green fw-bold' : ''}`
                    }
                  >
                    + Add Product
                  </NavLink>
                </li>
              )}
            </ul>
          </div>

          <div className="d-flex align-items-center gap-3 fs-5 text-brand-green">
            <button
              type="button"
              className="btn btn-link p-0 text-brand-green"
              onClick={() => setShowSearch((s) => !s)}
              aria-label="Search"
            >
              <i className="bi bi-search"></i>
            </button>

            <span className="position-relative" role="button">
              <i className="bi bi-heart"></i>
              {wishlistCount > 0 && (
                <span
                  className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-brand-green"
                  style={{ fontSize: '0.6rem' }}
                >
                  {wishlistCount}
                </span>
              )}
            </span>

            <button
              type="button"
              className="btn btn-link p-0 text-brand-green position-relative"
              data-bs-toggle="offcanvas"
              data-bs-target="#cartDrawer"
              aria-label="Shopping Bag"
            >
              <i className="bi bi-bag"></i>
              <span
                className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-brand-green"
                style={{ fontSize: '0.6rem' }}
              >
                {cartCount}
              </span>
            </button>

            {currentUser ? (
              <div className="dropdown">
                <button
                  className="btn btn-sm btn-outline-success rounded-pill px-3 dropdown-toggle d-flex align-items-center gap-1"
                  type="button"
                  data-bs-toggle="dropdown"
                >
                  <i className="bi bi-person-check-fill"></i>
                  <span className="small fw-semibold">{currentUser.full_name.split(' ')[0]}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0">
                  <li>
                    <span className="dropdown-item-text small text-muted">
                      {currentUser.email || 'Admin Staff'}
                    </span>
                  </li>
                  {currentUser.is_staff && (
                    <li>
                      <Link className="dropdown-item small fw-semibold text-brand-green" to="/manage">
                        <i className="bi bi-plus-circle me-1"></i> Store Manager
                      </Link>
                    </li>
                  )}
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button
                      type="button"
                      className="dropdown-item small text-danger"
                      onClick={onLogout}
                    >
                      <i className="bi bi-box-arrow-right me-1"></i> Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <Link
                to="/auth"
                className="btn btn-sm btn-brand px-3 py-1 d-flex align-items-center gap-1"
                style={{ fontSize: '0.82rem' }}
              >
                <i className="bi bi-person"></i> Sign In
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Expandable Search Bar */}
      {showSearch && (
        <div className="bg-brand-cream border-bottom py-2">
          <form onSubmit={handleSearchSubmit} className="container d-flex gap-2" style={{ maxWidth: '540px' }}>
            <input
              type="text"
              className="form-control form-control-sm rounded-pill px-3"
              placeholder="Search serums, cleansers, hair oil..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-brand btn-sm px-3">Search</button>
          </form>
        </div>
      )}
    </>
  );
}