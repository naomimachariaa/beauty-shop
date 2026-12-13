import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginStaff } from '../api';

export default function StaffLogin({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const authData = await loginStaff({ username, password });
      localStorage.setItem('beauty_token', authData.token);
      localStorage.setItem('beauty_user', JSON.stringify(authData.user));
      onAuthSuccess(authData.user);
      navigate('/manage');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-brand-cream py-5 min-vh-100 d-flex align-items-center">
      <div className="container" style={{ maxWidth: '430px' }}>
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="bg-brand-green text-white p-4 text-center">
            <span className="badge bg-white text-brand-green rounded-pill px-3 py-1 mb-2">
              <i className="bi bi-shield-lock-fill text-brand-gold me-1"></i> Store Administration
            </span>
            <h3 className="fw-bold mb-1">
              Staff <span className="text-brand-gold">Portal</span>
            </h3>
            <p className="small text-white-50 mb-0">
              Authorized store managers only.
            </p>
          </div>

          <div className="card-body p-4 bg-white">
            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Staff Username</label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  className="form-control rounded-3"
                  placeholder="Enter admin username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold">Password</label>
                <div className="input-group">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    className="form-control rounded-start-3"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-end-3"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label="Toggle password visibility"
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-brand w-100 py-2">
                {loading ? 'Verifying...' : 'Sign In to Store Manager'}
              </button>
            </form>

            <div className="text-center mt-3">
              <Link to="/" className="small text-muted text-decoration-none">
                <i className="bi bi-arrow-left me-1"></i> Return to Storefront
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}