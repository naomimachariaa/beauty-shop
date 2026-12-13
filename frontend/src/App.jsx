import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import MpesaCheckoutModal from './components/MpesaCheckoutModal';
import Home from './pages/Home';
import Shop from './pages/Shop';
import AuthPage from './pages/AuthPage';
import StaffLogin from './pages/StaffLogin';
import ManageProducts from './pages/ManageProducts';
import { formatKES } from './api';

function HashJump() {
  const { pathname, hash, key } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const isInitialLoad = !window.__appMounted;
    window.__appMounted = true;

    // Only strip hash on an actual browser reload (F5 / Ctrl+R)
    if (isInitialLoad && hash) {
      navigate(pathname, { replace: true });
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }

    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }

    const targetId = hash.replace('#', '');
    const jumpToElement = () => {
      const el = document.getElementById(targetId);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 85;
        window.scrollTo({ top: Math.max(0, y), left: 0, behavior: 'auto' });
        return true;
      }
      return false;
    };

    if (!jumpToElement()) {
      const timer = setTimeout(jumpToElement, 200);
      return () => clearTimeout(timer);
    }
  }, [pathname, hash, key, navigate]);

  return null;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('beauty_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickViewQty, setQuickViewQty] = useState(1);
  const [showMpesaModal, setShowMpesaModal] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('beauty_token');
    localStorage.removeItem('beauty_user');
    setCurrentUser(null);
  };

  const handleAddToCart = (product, qtyToAdd = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + qtyToAdd } : item
        );
      }
      return [...prev, { ...product, qty: qtyToAdd }];
    });
  };

  const handleUpdateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleToggleWishlist = (id) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleOpenQuickView = (product) => {
    setQuickViewProduct(product);
    setQuickViewQty(1);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);

  return (
    <BrowserRouter>
      <HashJump />
      <Navbar
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <Routes>
        <Route
          path="/"
          element={
            <Home
              onAddToCart={handleAddToCart}
              onQuickView={handleOpenQuickView}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
            />
          }
        />
        <Route
          path="/shop"
          element={
            <Shop
              onAddToCart={handleAddToCart}
              onQuickView={handleOpenQuickView}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
            />
          }
        />
        <Route
          path="/auth"
          element={<AuthPage onAuthSuccess={setCurrentUser} />}
        />
        <Route
          path="/staff-login"
          element={<StaffLogin onAuthSuccess={setCurrentUser} />}
        />
        <Route
          path="/manage"
          element={
            !currentUser ? (
              <Navigate to="/staff-login" replace />
            ) : !currentUser.is_staff ? (
              <div className="container py-5 text-center" style={{ maxWidth: '520px' }}>
                <div className="bg-brand-cream rounded-4 p-5 border">
                  <i className="bi bi-shield-lock text-brand-green display-4 mb-3 d-block"></i>
                  <h4 className="fw-bold">Admin Access Required</h4>
                  <p className="small text-muted mb-4">
                    Only store administrators can add or remove products.
                  </p>
                  <Link to="/shop" className="btn btn-brand btn-sm px-4">
                    Back to Shop
                  </Link>
                </div>
              </div>
            ) : (
              <ManageProducts />
            )
          }
        />
      </Routes>

      <Footer />

      <CartDrawer
        cart={cart}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onOpenCheckout={() => setShowMpesaModal(true)}
      />

      {/* Global Product Quick-View Modal */}
      {quickViewProduct && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1055 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-4 border-0 overflow-hidden">
              <div className="modal-header border-0 pb-0">
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setQuickViewProduct(null)}
                ></button>
              </div>
              <div className="modal-body p-4 pt-2">
                <div className="row g-4 align-items-center">
                  <div className="col-md-5">
                    <img
                      src={quickViewProduct.image_url}
                      alt={quickViewProduct.name}
                      className="img-fluid rounded-4 w-100"
                      style={{ height: '270px', objectFit: 'cover' }}
                    />
                  </div>
                  <div className="col-md-7">
                    <span className="badge bg-brand-cream text-brand-green border mb-2">
                      {quickViewProduct.category_name}
                    </span>
                    <h4 className="fw-bold">{quickViewProduct.name}</h4>
                    <div className="small text-warning mb-2">
                      <i className="bi bi-star-fill"></i> {quickViewProduct.rating} •{' '}
                      <span className="text-success fw-semibold">{quickViewProduct.stock} in stock</span>
                    </div>
                    <h4 className="fw-bold text-brand-green mb-3">
                      {formatKES(quickViewProduct.price)}
                      {quickViewProduct.old_price && (
                        <small className="text-muted text-decoration-line-through fs-6 ms-2">
                          {formatKES(quickViewProduct.old_price)}
                        </small>
                      )}
                    </h4>
                    <p className="text-muted small mb-4">
                      {quickViewProduct.short_description ||
                        'Dermatologist-tested clean beauty formula crafted with nourishing botanical extracts.'}
                    </p>

                    <div className="d-flex align-items-center gap-3">
                      <div className="input-group" style={{ width: '120px' }}>
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => setQuickViewQty((q) => Math.max(1, q - 1))}
                        >
                          -
                        </button>
                        <input
                          type="text"
                          readOnly
                          value={quickViewQty}
                          className="form-control text-center fw-bold"
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => setQuickViewQty((q) => q + 1)}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="btn btn-brand flex-grow-1"
                        onClick={() => {
                          handleAddToCart(quickViewProduct, quickViewQty);
                          setQuickViewProduct(null);
                        }}
                      >
                        Add to Beauty Bag <i className="bi bi-bag-plus ms-1"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global M-Pesa Checkout Modal */}
      <MpesaCheckoutModal
        show={showMpesaModal}
        onClose={() => setShowMpesaModal(false)}
        cart={cart}
        totalAmount={cartTotal}
        currentUser={currentUser}
        onOrderSuccess={() => setCart([])}
      />
    </BrowserRouter>
  );
}