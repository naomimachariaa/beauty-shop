import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  fetchHomeData,
  fetchProducts,
  subscribeNewsletter,
  formatKES,
} from '../api';
import ProductCard from '../components/ProductCard';

const INSTA_PHOTOS = [
  'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=600&q=80',
];

export default function Home({ onAddToCart, onQuickView, wishlist, onToggleWishlist }) {
  const navigate = useNavigate();
  const [data, setData] = useState({
    categories: [],
    bestsellers: [],
    deals_of_day: [],
    new_arrivals: [],
    testimonials: [],
    blogs: [],
    faqs: [],
  });
  const [displayedProducts, setDisplayedProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('All');
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const [email, setEmail] = useState('');
  const [subFeedback, setSubFeedback] = useState({ text: '', error: false });
  const [timeLeft, setTimeLeft] = useState({ days: 4, hours: 14, mins: 48, secs: 18 });

  useEffect(() => {
    fetchHomeData()
      .then((res) => {
        setData(res);
        setDisplayedProducts(res.bestsellers);
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 };
        if (prev.mins > 0) return { ...prev, mins: prev.mins - 1, secs: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, mins: 59, secs: 59 };
        if (prev.days > 0) return { days: prev.days - 1, hours: 23, mins: 59, secs: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCategoryFilter = async (categoryName) => {
    setActiveTab(categoryName);
    try {
      const results = await fetchProducts(categoryName, '');
      setDisplayedProducts(results);
    } catch {
      setDisplayedProducts(
        categoryName === 'All'
          ? data.bestsellers
          : data.bestsellers.filter((p) => p.category_name === categoryName)
      );
    }
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    try {
      const res = await subscribeNewsletter(email);
      setSubFeedback({ text: res.message, error: false });
      setEmail('');
    } catch (err) {
      setSubFeedback({ text: err.message, error: true });
    }
  };

  return (
    <div id="top">
      {/* Hero Section */}
      <section className="bg-brand-cream py-5 position-relative overflow-hidden">
        <div className="container py-lg-3">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="d-inline-flex align-items-center gap-2 bg-white border rounded-pill px-3 py-2 mb-3 shadow-sm">
                <i className="bi bi-stars text-brand-gold"></i>
                <span className="small fw-semibold text-brand-green">The Best Online Beauty Store</span>
              </div>

              <h1 className="display-4 fw-bold lh-sm mb-3">
                Your Ultimate <span className="text-brand-gold">Beauty &amp; Cosmetics</span> Hub
              </h1>

              <p className="text-muted mb-4 pe-lg-4">
                Experience radiant, healthy skin with clean botanical formulations, nourishing serums, and everyday beauty essentials—delivered fast with instant M-Pesa checkout.
              </p>

              <div className="d-flex flex-wrap align-items-center gap-4">
                <Link to="/shop" className="btn btn-brand">
                  Shop Now <i className="bi bi-arrow-right ms-2"></i>
                </Link>
                <Link to="/shop" className="text-dark fw-semibold text-decoration-underline small">
                  View All Products
                </Link>
              </div>
            </div>

            <div className="col-lg-6 position-relative text-center">
              <div className="position-relative d-inline-block w-100" style={{ maxWidth: '470px' }}>
                <img
                  src="https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=900&q=85"
                  alt="Glowing Skincare Model"
                  className="img-fluid rounded-4 shadow"
                  style={{ height: '450px', width: '100%', objectFit: 'cover' }}
                />

                <div className="hero-seal position-absolute top-0 end-0 m-3">
                  <span>100%</span>
                  <span className="text-brand-gold">ORGANIC</span>
                  <span>QUALITY</span>
                </div>

                <div className="hero-rating-pill position-absolute bottom-0 end-0 m-3 d-flex align-items-center gap-2">
                  <span className="badge rounded-circle bg-brand-green p-2">
                    <i className="bi bi-star-fill text-brand-gold"></i>
                  </span>
                  <div className="text-start lh-1">
                    <div className="fw-bold small">4.8 ★</div>
                    <small className="text-muted" style={{ fontSize: '0.7rem' }}>2.5k+ Reviews</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Green Category Ticker Strip */}
      <div className="bg-brand-green text-white py-3">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3 small fw-semibold">
          {['Skin Care', 'Makeup', 'Hair Care', 'Fragrances', 'Nail Care', 'Body Care'].map((label) => (
            <span key={label} className="d-flex align-items-center gap-2">
              <i className="bi bi-asterisk text-brand-gold"></i> {label}
            </span>
          ))}
        </div>
      </div>

      {/* Shop by Category + Dual Promo Banners */}
      <section id="categories" className="py-5 container">
        <div className="text-center mb-4">
          <small className="text-muted fw-semibold text-uppercase">Our Categories</small>
          <h2 className="fw-bold mt-1">
            Shop by <span className="text-brand-gold">Category</span>
          </h2>
        </div>

        <div className="row justify-content-center g-4 text-center mb-5">
          {data.categories.map((cat) => (
            <div
              key={cat.id}
              className="col-6 col-sm-4 col-md-2"
              role="button"
              onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.name)}`)}
            >
              <div className="category-circle-wrap shadow-sm mb-2">
                <img src={cat.image_url} alt={cat.name} />
              </div>
              <h6 className="fw-bold mb-0">{cat.name}</h6>
              <small className="text-muted" style={{ fontSize: '0.75rem' }}>Explore Collection</small>
            </div>
          ))}
        </div>

        <div className="row g-4">
          <div className="col-md-6">
            <div className="rounded-4 bg-brand-sand overflow-hidden d-flex align-items-center justify-content-between h-100">
              <div className="p-4">
                <span className="badge bg-white text-dark rounded-pill px-3 py-1 mb-2">Flat 20% Discount</span>
                <h3 className="fw-bold mb-2">
                  Special <span className="text-brand-gold">Hair Care</span> Deals
                </h3>
                <p className="small text-muted mb-3">
                  Cold-pressed botanical oils, silk masks &amp; scalp elixirs.
                </p>
                <Link to="/shop?category=Hair%20Care" className="btn btn-brand btn-sm">
                  Shop Now <i className="bi bi-arrow-right ms-1"></i>
                </Link>
              </div>
              <img
                src="https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=450&q=80"
                alt="Hair Care"
                style={{ width: '42%', height: '240px', objectFit: 'cover' }}
              />
            </div>
          </div>

          <div className="col-md-6">
            <div className="rounded-4 bg-brand-green text-white overflow-hidden d-flex align-items-center justify-content-between h-100">
              <div className="p-4">
                <span className="badge bg-white text-brand-green rounded-pill px-3 py-1 mb-2">Flat 25% Discount</span>
                <h3 className="fw-bold mb-2">
                  Save Big on <span className="text-brand-gold">Skincare</span>
                </h3>
                <p className="small text-white-50 mb-3">
                  Hydrating vitamin serums &amp; daily barrier protection.
                </p>
                <Link to="/shop?category=Skin%20Care" className="btn btn-light btn-sm rounded-pill px-3 fw-semibold">
                  Shop Now <i className="bi bi-arrow-right ms-1"></i>
                </Link>
              </div>
              <img
                src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=450&q=80"
                alt="Skincare"
                style={{ width: '42%', height: '240px', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* About Us */}
      <section id="about" className="py-5 bg-brand-cream">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="row g-3">
                <div className="col-6">
                  <img
                    src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=500&q=80"
                    className="img-fluid rounded-4 shadow-sm mb-3"
                    style={{ height: '200px', width: '100%', objectFit: 'cover' }}
                    alt="Spa Care 1"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=500&q=80"
                    className="img-fluid rounded-4 shadow-sm"
                    style={{ height: '160px', width: '100%', objectFit: 'cover' }}
                    alt="Spa Care 2"
                  />
                </div>
                <div className="col-6 pt-4">
                  <img
                    src="https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=500&q=80"
                    className="img-fluid rounded-4 shadow-sm mb-3"
                    style={{ height: '160px', width: '100%', objectFit: 'cover' }}
                    alt="Spa Care 3"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=500&q=80"
                    className="img-fluid rounded-4 shadow-sm"
                    style={{ height: '200px', width: '100%', objectFit: 'cover' }}
                    alt="Spa Care 4"
                  />
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <small className="text-muted fw-semibold text-uppercase">About Us</small>
              <h2 className="fw-bold mt-1 mb-3">
                Your Journey to <span className="text-brand-gold">Effortless Elegance</span>
              </h2>
              <p className="text-muted">
                We believe skincare and beauty rituals should feel calm, transparent, and deeply nourishing. Every product in our collection is dermatologist-approved, cruelty-free, and crafted with active botanicals.
              </p>

              <div className="bg-brand-green text-white rounded-4 p-4 my-4">
                <div className="row text-center g-3">
                  <div className="col-4 border-end border-secondary">
                    <h3 className="fw-bold text-brand-gold mb-0">25+</h3>
                    <small className="text-white-50">Categories</small>
                  </div>
                  <div className="col-4 border-end border-secondary">
                    <h3 className="fw-bold text-brand-gold mb-0">2000+</h3>
                    <small className="text-white-50">Products</small>
                  </div>
                  <div className="col-4">
                    <h3 className="fw-bold text-brand-gold mb-0">99%</h3>
                    <small className="text-white-50">Satisfied Clients</small>
                  </div>
                </div>
              </div>

              <div className="d-flex align-items-center gap-3">
                <Link to="/shop" className="btn btn-brand">
                  Explore More <i className="bi bi-arrow-right ms-1"></i>
                </Link>
                <span className="fst-italic text-brand-green fw-semibold">Beauty Shop Studio</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Best Sellers */}
      <section id="bestsellers" className="py-5 container">
        <div className="text-center mb-4">
          <small className="text-muted fw-semibold text-uppercase">Our Products</small>
          <h2 className="fw-bold mt-1">
            Our <span className="text-brand-gold">Best Sellers</span>
          </h2>

          <div className="d-flex flex-wrap justify-content-center gap-2 mt-3">
            {['All', 'Skin Care', 'Makeup', 'Hair Care', 'Fragrances', 'Nail Care'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => handleCategoryFilter(tab)}
                className={`btn btn-sm rounded-pill px-3 ${
                  activeTab === tab ? 'btn-brand' : 'btn-outline-secondary'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="row g-3">
          {displayedProducts.map((product) => (
            <div key={product.id} className="col-6 col-md-4 col-lg-2">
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

        <div className="text-center mt-4">
          <Link to="/shop" className="btn btn-brand">
            View All Products <i className="bi bi-arrow-right ms-1"></i>
          </Link>
        </div>
      </section>

      {/* Summer Glow Deals */}
      <section id="deals" className="container my-5">
        <div className="rounded-4 overflow-hidden shadow-sm">
          <div className="row g-0 align-items-stretch">
            <div className="col-md-3 d-none d-md-block">
              <img
                src="https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=500&q=80"
                alt="Summer Glow Left"
                className="w-100 h-100"
                style={{ objectFit: 'cover', minHeight: '320px' }}
              />
            </div>

            <div className="col-md-6 bg-brand-green text-white p-4 p-lg-5 text-center d-flex flex-column justify-content-center">
              <small className="text-brand-gold fw-semibold text-uppercase">Limited Offer</small>
              <h2 className="fw-bold mt-1">
                Summer <span className="text-brand-gold">Glow Deals</span>
              </h2>
              <p className="small text-white-50 mb-4">Get up to 50% off—Limited Time Offer!</p>

              <div className="d-flex justify-content-center gap-2 gap-sm-3 mb-4">
                {[
                  [String(timeLeft.days).padStart(2, '0'), 'Days'],
                  [String(timeLeft.hours).padStart(2, '0'), 'Hours'],
                  [String(timeLeft.mins).padStart(2, '0'), 'Mins'],
                  [String(timeLeft.secs).padStart(2, '0'), 'Sec'],
                ].map(([val, label]) => (
                  <div key={label} className="bg-white text-dark rounded-3 px-3 py-2" style={{ minWidth: '68px' }}>
                    <h4 className="fw-bold text-brand-green mb-0">{val}</h4>
                    <small className="text-muted" style={{ fontSize: '0.72rem' }}>{label}</small>
                  </div>
                ))}
              </div>

              <div>
                <Link to="/shop" className="btn btn-light rounded-pill px-4 fw-semibold">
                  Shop Now <i className="bi bi-arrow-right ms-1"></i>
                </Link>
              </div>
            </div>

            <div className="col-md-3 d-none d-md-block">
              <img
                src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=500&q=80"
                alt="Summer Glow Right"
                className="w-100 h-100"
                style={{ objectFit: 'cover', minHeight: '320px' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Deals of the Day */}
      <section className="py-5 container">
        <div className="text-center mb-4">
          <small className="text-muted fw-semibold text-uppercase">Today&apos;s Picks</small>
          <h2 className="fw-bold mt-1">
            Deals of <span className="text-brand-gold">the Day</span>
          </h2>
        </div>

        <div className="row g-4">
          {data.deals_of_day.map((deal) => (
            <div key={deal.id} className="col-lg-6">
              <div className="card product-card p-3 h-100">
                <div className="row g-3 align-items-center">
                  <div className="col-5">
                    <div className="product-img-box">
                      {deal.discount_badge && (
                        <span className="badge bg-brand-green position-absolute top-0 start-0 m-2">
                          {deal.discount_badge}
                        </span>
                      )}
                      <img
                        src={deal.image_url}
                        alt={deal.name}
                        role="button"
                        onClick={() => onQuickView(deal)}
                        className="w-100"
                        style={{ height: '190px', objectFit: 'cover' }}
                      />
                    </div>
                  </div>
                  <div className="col-7">
                    <small className="text-muted">{deal.category_name}</small>
                    <h5 className="fw-bold mb-1">{deal.name}</h5>
                    <div className="mb-2">
                      <span className="fw-bold text-brand-green fs-5">{formatKES(deal.price)}</span>
                      {deal.old_price && (
                        <small className="text-muted text-decoration-line-through ms-2">
                          {formatKES(deal.old_price)}
                        </small>
                      )}
                    </div>
                    <div className="small text-warning mb-2">
                      <i className="bi bi-star-fill"></i> {deal.rating} <span className="text-muted">(120+ reviews)</span>
                    </div>
                    <p className="small text-muted mb-3">{deal.short_description}</p>
                    <button
                      type="button"
                      onClick={() => onAddToCart(deal, 1)}
                      className="btn btn-brand btn-sm"
                    >
                      Add to Bag <i className="bi bi-bag-plus ms-1"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Weekly Beauty Must-Haves */}
      <section className="container my-4">
        <div className="bg-brand-sand rounded-4 p-5 text-center">
          <small className="text-muted fw-semibold text-uppercase">Curated Favorites</small>
          <h2 className="fw-bold mt-1">
            Weekly Beauty <span className="text-brand-gold">Must-Haves</span>
          </h2>
          <p className="text-muted mx-auto mb-3" style={{ maxWidth: '520px' }}>
            Editor-approved serums, hydrating creams, and botanical essentials restocked every week.
          </p>
          <Link to="/shop" className="btn btn-brand">
            Shop Now <i className="bi bi-arrow-right ms-1"></i>
          </Link>
        </div>
      </section>

      {/* New Arrival Products */}
      <section id="new-arrivals" className="py-5 container">
        <div className="text-center mb-4">
          <small className="text-muted fw-semibold text-uppercase">Fresh Drops</small>
          <h2 className="fw-bold mt-1">
            New Arrival <span className="text-brand-gold">Products</span>
          </h2>
        </div>

        <div className="row g-4">
          <div className="col-lg-3">
            <div className="bg-brand-green text-white rounded-4 overflow-hidden h-100 d-flex flex-column justify-content-between">
              <div className="p-4">
                <span className="badge bg-white text-brand-green rounded-pill mb-2">New Season</span>
                <h4 className="fw-bold">
                  Discover New <span className="text-brand-gold">Signature Glow</span>
                </h4>
                <p className="small text-white-50 mb-3">
                  Clean active formulas made to brighten and hydrate.
                </p>
                <Link to="/shop" className="btn btn-light btn-sm rounded-pill px-3 fw-semibold">
                  Shop Now <i className="bi bi-arrow-right ms-1"></i>
                </Link>
              </div>
              <img
                src="https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=500&q=80"
                alt="Signature Glow"
                className="w-100"
                style={{ height: '250px', objectFit: 'cover' }}
              />
            </div>
          </div>

          <div className="col-lg-9">
            <div className="row g-3">
              {data.new_arrivals.map((item) => (
                <div key={item.id} className="col-6 col-md-4">
                  <ProductCard
                    product={item}
                    onAddToCart={(p) => onAddToCart(p, 1)}
                    onQuickView={onQuickView}
                    isWishlisted={wishlist.includes(item.id)}
                    onToggleWishlist={onToggleWishlist}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* What Our Clients Say */}
      {data.testimonials.length > 0 && (
        <section className="py-5 bg-brand-cream text-center">
          <div className="container" style={{ maxWidth: '760px' }}>
            <small className="text-muted fw-semibold text-uppercase">Testimonials</small>
            <h2 className="fw-bold mt-1 mb-4">
              What Our <span className="text-brand-gold">Clients Say</span>
            </h2>

            <div className="d-flex justify-content-center align-items-center gap-3 mb-4">
              {data.testimonials.map((t, idx) => (
                <img
                  key={t.id}
                  src={t.avatar_url}
                  alt={t.client_name}
                  onClick={() => setActiveTestimonial(idx)}
                  className={`client-avatar ${idx === activeTestimonial ? 'active' : ''}`}
                />
              ))}
            </div>

            <p className="text-muted fst-italic fs-5 mb-3">
              &ldquo;{data.testimonials[activeTestimonial]?.quote}&rdquo;
            </p>

            <div className="text-warning mb-1">
              <i className="bi bi-star-fill"></i>
              <i className="bi bi-star-fill"></i>
              <i className="bi bi-star-fill"></i>
              <i className="bi bi-star-fill"></i>
              <i className="bi bi-star-fill"></i>
            </div>

            <h6 className="fw-bold mb-0">{data.testimonials[activeTestimonial]?.client_name}</h6>
            <small className="text-muted">{data.testimonials[activeTestimonial]?.role}</small>

            <div className="d-flex justify-content-center gap-2 mt-3">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary rounded-circle"
                onClick={() =>
                  setActiveTestimonial((prev) =>
                    prev === 0 ? data.testimonials.length - 1 : prev - 1
                  )
                }
              >
                <i className="bi bi-arrow-left"></i>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-brand rounded-circle"
                onClick={() =>
                  setActiveTestimonial((prev) => (prev + 1) % data.testimonials.length)
                }
              >
                <i className="bi bi-arrow-right"></i>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* News & Blogs */}
      <section id="blogs" className="py-5 container">
        <div className="text-center mb-4">
          <small className="text-muted fw-semibold text-uppercase">Beauty Journal</small>
          <h2 className="fw-bold mt-1">
            News &amp; <span className="text-brand-gold">Blogs</span>
          </h2>
        </div>

        <div className="row g-4">
          {data.blogs.map((blog) => (
            <div key={blog.id} className="col-md-4">
              <div className="card product-card h-100 border-0 shadow-sm overflow-hidden">
                <img
                  src={blog.image_url}
                  alt={blog.title}
                  className="card-img-top"
                  style={{ height: '210px', objectFit: 'cover' }}
                />
                <div className="card-body">
                  <small className="text-brand-gold fw-semibold">{blog.published_date}</small>
                  <h5 className="fw-bold mt-1">{blog.title}</h5>
                  <p className="small text-muted">{blog.excerpt}</p>
                  <a href="#blogs" className="text-brand-green fw-semibold small text-decoration-none">
                    Read More <i className="bi bi-arrow-right ms-1"></i>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Our Instagram Collage */}
      <section className="py-5 bg-brand-cream">
        <div className="container">
          <div className="text-center mb-4">
            <small className="text-muted fw-semibold text-uppercase">@BeautyShopOfficial</small>
            <h2 className="fw-bold mt-1">
              Our <span className="text-brand-gold">Instagram</span>
            </h2>
          </div>

          <div className="row g-3">
            <div className="col-md-3 d-flex flex-column gap-3">
              <img src={INSTA_PHOTOS[0]} alt="Insta 1" className="rounded-4 w-100" style={{ height: '185px', objectFit: 'cover' }} />
              <img src={INSTA_PHOTOS[1]} alt="Insta 2" className="rounded-4 w-100" style={{ height: '185px', objectFit: 'cover' }} />
            </div>
            <div className="col-md-6">
              <img src={INSTA_PHOTOS[2]} alt="Insta Feature" className="rounded-4 w-100" style={{ height: '386px', objectFit: 'cover' }} />
            </div>
            <div className="col-md-3 d-flex flex-column gap-3">
              <img src={INSTA_PHOTOS[3]} alt="Insta 3" className="rounded-4 w-100" style={{ height: '185px', objectFit: 'cover' }} />
              <img src={INSTA_PHOTOS[4]} alt="Insta 4" className="rounded-4 w-100" style={{ height: '185px', objectFit: 'cover' }} />
            </div>
            <div className="col-md-6">
              <img src={INSTA_PHOTOS[5]} alt="Insta 5" className="rounded-4 w-100" style={{ height: '180px', objectFit: 'cover' }} />
            </div>
            <div className="col-md-6">
              <img src={INSTA_PHOTOS[6]} alt="Insta 6" className="rounded-4 w-100" style={{ height: '180px', objectFit: 'cover' }} />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="py-5 container" style={{ maxWidth: '820px' }}>
        <div className="text-center mb-4">
          <small className="text-muted fw-semibold text-uppercase">Support</small>
          <h2 className="fw-bold mt-1">
            Frequently Asked <span className="text-brand-gold">Questions</span>
          </h2>
        </div>

        <div className="accordion" id="beautyFaqAccordion">
          {data.faqs.map((faq, idx) => (
            <div key={faq.id} className="accordion-item mb-3 border rounded-3 overflow-hidden">
              <h2 className="accordion-header">
                <button
                  className={`accordion-button fw-semibold ${idx !== 0 ? 'collapsed' : ''}`}
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target={`#faqItem-${faq.id}`}
                >
                  {faq.question}
                </button>
              </h2>
              <div
                id={`faqItem-${faq.id}`}
                className={`accordion-collapse collapse ${idx === 0 ? 'show' : ''}`}
                data-bs-parent="#beautyFaqAccordion"
              >
                <div className="accordion-body text-muted small">{faq.answer}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Four Trust Badges */}
      <section className="container py-4 border-top">
        <div className="row g-4">
          {[
            ['bi-truck', 'Free Shipping', 'Free Nairobi delivery above KES 5,000'],
            ['bi-phone-vibrate', 'Instant M-Pesa', 'Fast & secure Lipa Na M-Pesa STK'],
            ['bi-patch-check', '100% Authentic', 'Dermatologist-tested clean beauty'],
            ['bi-headset', '24/7 Support', 'We support online all days'],
          ].map(([icon, title, sub]) => (
            <div key={title} className="col-6 col-md-3 d-flex align-items-center gap-3">
              <div
                className="rounded-circle bg-brand-green text-white d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: '48px', height: '48px' }}
              >
                <i className={`bi ${icon} fs-5 text-brand-gold`}></i>
              </div>
              <div>
                <h6 className="fw-bold mb-0">{title}</h6>
                <small className="text-muted" style={{ fontSize: '0.75rem' }}>{sub}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Join Our Beauty Club */}
      <section id="newsletter" className="container my-5">
        <div className="bg-brand-green text-white rounded-4 p-4 p-lg-5 text-center">
          <small className="text-brand-gold fw-semibold text-uppercase">Our Newsletter</small>
          <h2 className="fw-bold mt-1">
            Join Our <span className="text-brand-gold">Beauty Club</span>
          </h2>
          <p className="small text-white-50 mx-auto mb-4" style={{ maxWidth: '480px' }}>
            Subscribe to our newsletter for early access to new drops, skincare guides, and 15% off your next order.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="d-flex flex-column flex-sm-row justify-content-center gap-2 mx-auto"
            style={{ maxWidth: '480px' }}
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control rounded-pill px-4"
              placeholder="Enter Email Address"
            />
            <button type="submit" className="btn btn-light rounded-pill px-4 fw-semibold">
              Subscribe
            </button>
          </form>

          {subFeedback.text && (
            <div className={`mt-3 small fw-semibold ${subFeedback.error ? 'text-warning' : 'text-info'}`}>
              {subFeedback.text}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}