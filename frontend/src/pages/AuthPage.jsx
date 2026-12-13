import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { loginCustomer, registerCustomer } from '../api';

export default function AuthPage({ onAuthSuccess }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(searchParams.get('mode') === 'signup');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsSignup(searchParams.get('mode') === 'signup');
    setError('');
  }, [searchParams]);

  const switchMode = (signupMode) => {
    setIsSignup(signupMode);
    setError('');
    setSuccessMsg('');
    setSearchParams(signupMode ? { mode: 'signup' } : {});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (isSignup) {
        const res = await registerCustomer({
          full_name: fullName,
          email,
          phone_number: phoneNumber,
          password,
        });
        setIdentifier(email);
        setPassword('');
        setIsSignup(false);
        setSearchParams({});
        setSuccessMsg(res.message || 'Account created! Please sign in.');
      } else {
        const authData = await loginCustomer({ identifier, password });
        localStorage.setItem('beauty_token', authData.token);
        localStorage.setItem('beauty_user', JSON.stringify(authData.user));
        onAuthSuccess(authData.user);
        navigate(authData.user.is_staff ? '/manage' : '/shop');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-brand-cream py-5 min-vh-100 d-flex align-items-center">
      <div className="container" style={{ maxWidth: '470px' }}>
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="bg-brand-green text-white p-4 text-center">
            <span className="badge bg-white text-brand-green rounded-pill px-3 py-1 mb-2">
              <i className="bi bi-stars text-brand-gold me-1"></i> Beauty Shop Account
            </span>
            <h3 className="fw-bold mb-1">
              {isSignup ? (
                <>Create Your <span className="text-brand-gold">Account</span></>
              ) : (
                <>Welcome <span className="text-brand-gold">Back</span></>
              )}
            </h3>
            <p className="small text-white-50 mb-0">
              {isSignup
                ? 'Sign up to get 25% OFF your first order & faster M-Pesa checkout.'
                : 'Sign in with your email, phone number, or staff username.'}
            </p>
          </div>

          <div className="card-body p-4 bg-white">
            <div className="d-flex gap-2 bg-brand-cream p-1 rounded-pill mb-4">
              <button
                type="button"
                onClick={() => switchMode(false)}
                className={`btn btn-sm rounded-pill flex-grow-1 fw-semibold ${
                  !isSignup ? 'btn-brand' : 'btn-link text-dark text-decoration-none'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode(true)}
                className={`btn btn-sm rounded-pill flex-grow-1 fw-semibold ${
                  isSignup ? 'btn-brand' : 'btn-link text-dark text-decoration-none'
                }`}
              >
                Sign Up
              </button>
            </div>

            {successMsg && <div className="alert alert-success py-2 small">{successMsg}</div>}
            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <form onSubmit={handleSubmit}>
              {isSignup ? (
                <>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Full Name</label>
                    <input
                      type="text"
                      required
                      className="form-control rounded-3"
                      placeholder="e.g. Wanjiku Kamau"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Email Address</label>
                    <input
                      type="email"
                      required
                      className="form-control rounded-3"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">M-Pesa Phone Number</label>
                    <input
                      type="tel"
                      required
                      className="form-control rounded-3"
                      placeholder="0712345678"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Email, Phone, or Username</label>
                  <input
                    type="text"
                    required
                    className="form-control rounded-3"
                    placeholder="you@example.com, 0712345678, or admin"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>
              )}

              <div className="mb-4">
                <label className="form-label small fw-semibold">Password</label>
                <div className="input-group">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={4}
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
                {loading
                  ? 'Please wait...'
                  : isSignup
                  ? 'Create Account'
                  : 'Sign In'}
              </button>
            </form>

            <div className="text-center mt-3">
              <Link to="/" className="small text-muted text-decoration-none">
                <i className="bi bi-arrow-left me-1"></i> Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}