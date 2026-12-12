import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchProducts, fetchHomeData } from '../api';
import ProductCard from '../components/ProductCard';

export default function Shop({ onAddToCart, onQuickView, wishlist, onToggleWishlist }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [sortBy, setSortBy] = useState('featured');
  const [dealsOnly, setDealsOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
    setSearchTerm(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    fetchHomeData()
      .then((res) => setCategories(res.categories || []))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchProducts(selectedCategory, searchTerm)
      .then((res) => setProducts(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedCategory, searchTerm]);

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    const next = {};
    if (cat !== 'All') next.category = cat;
    if (searchTerm) next.search = searchTerm;
    setSearchParams(next);
  };

  const visibleProducts = useMemo(() => {
    let list = [...products];
    if (dealsOnly) {
      list = list.filter((p) => p.discount_badge || p.old_price);
    }
    if (sortBy === 'price-asc') {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => Number(b.rating) - Number(a.rating));
    }
    return list;
  }, [products, dealsOnly, sortBy]);

  return (
    <div>
      {/* Shop Page Header Banner */}
      <section className="bg-brand-cream py-4 border-bottom">
        <div className="container">
          <nav aria-label="breadcrumb" className="small mb-2">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item">
                <Link to="/" className="text-brand-green text-decoration-none">Home</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">Shop</li>
            </ol>
          </nav>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <h1 className="fw-bold mb-1">
                Beauty &amp; Cosmetics <span className="text-brand-gold">Shop</span>
              </h1>
              <p className="text-muted small mb-0">
                Explore clean skincare, makeup, hair care, fragrances &amp; nail essentials with instant M-Pesa checkout.
              </p>
            </div>
            <span className="badge bg-brand-green px-3 py-2 rounded-pill">
              {visibleProducts.length} Products Available
            </span>
          </div>
        </div>
      </section>

      {/* Main Catalog Area */}
      <section className="container py-5">
        <div className="row g-4">
          {/* Left Filter Sidebar */}
          <div className="col-lg-3">
            <div className="bg-brand-cream rounded-4 p-4 sticky-top" style={{ top: '95px' }}>
              <h6 className="fw-bold text-brand-green mb-3">Search Catalog</h6>
              <div className="input-group input-group-sm mb-4">
                <input
                  type="text"
                  className="form-control rounded-start-pill px-3"
                  placeholder="Product name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-end-pill"
                    onClick={() => setSearchTerm('')}
                  >
                    <i className="bi bi-x"></i>
                  </button>
                )}
              </div>

              <h6 className="fw-bold text-brand-green mb-3">Categories</h6>
              <div className="d-flex flex-column gap-2 mb-4">
                {['All', ...categories.map((c) => c.name)].map((catName) => (
                  <button
                    key={catName}
                    type="button"
                    onClick={() => handleSelectCategory(catName)}
                    className={`btn btn-sm text-start rounded-pill px-3 ${
                      selectedCategory === catName
                        ? 'btn-brand'
                        : 'btn-white bg-white border text-dark'
                    }`}
                  >
                    {catName}
                  </button>
                ))}
              </div>

              <div className="form-check form-switch mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="dealsSwitch"
                  checked={dealsOnly}
                  onChange={(e) => setDealsOnly(e.target.checked)}
                />
                <label className="form-check-label small fw-semibold" htmlFor="dealsSwitch">
                  Discounted Deals Only
                </label>
              </div>

              <button
                type="button"
                className="btn btn-outline-secondary btn-sm rounded-pill w-100"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchTerm('');
                  setDealsOnly(false);
                  setSortBy('featured');
                  setSearchParams({});
                }}
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Right Product Grid */}
          <div className="col-lg-9">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-2 border-bottom">
              <div className="small text-muted">
                Showing <strong>{visibleProducts.length}</strong> items
                {selectedCategory !== 'All' && (
                  <> in <strong className="text-brand-green">{selectedCategory}</strong></>
                )}
              </div>

              <div className="d-flex align-items-center gap-2">
                <label className="small text-muted mb-0">Sort by:</label>
                <select
                  className="form-select form-select-sm rounded-pill"
                  style={{ width: '185px' }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-success" role="status"></div>
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="text-center py-5 bg-brand-cream rounded-4">
                <h5 className="fw-bold">No matching beauty products found</h5>
                <p className="small text-muted">Try clearing your search or selecting another category.</p>
                <button
                  type="button"
                  onClick={() => handleSelectCategory('All')}
                  className="btn btn-brand btn-sm"
                >
                  Show All Products
                </button>
              </div>
            ) : (
              <div className="row g-3">
                {visibleProducts.map((product) => (
                  <div key={product.id} className="col-6 col-md-4">
                    <ProductCard
                      product={product}
                      onAddToCart={(p) => onAddToCart(p, 1)}
                      onQuickView={onQuickView}
                      isWishlisted={wishlist.includes(product.id)}
                      onToggleWishlist={onToggleWishlist}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}