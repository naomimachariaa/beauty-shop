import React from 'react';
import { formatKES } from '../api';

export default function ProductCard({
  product,
  onAddToCart,
  onQuickView,
  isWishlisted,
  onToggleWishlist,
}) {
  return (
    <div className="card product-card h-100 p-2">
      <div className="product-img-box">
        {product.discount_badge && (
          <span
            className="badge position-absolute top-0 start-0 m-2 px-2 py-1"
            style={{ backgroundColor: '#114228', fontSize: '0.68rem', borderRadius: '6px' }}
          >
            {product.discount_badge}
          </span>
        )}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          className="wishlist-btn position-absolute top-0 end-0 m-2"
          aria-label="Wishlist"
        >
          <i className={`bi ${isWishlisted ? 'bi-heart-fill text-danger' : 'bi-heart text-muted'} small`}></i>
        </button>
        <img
          src={product.image_url}
          alt={product.name}
          role="button"
          onClick={() => onQuickView(product)}
          className="w-100"
          style={{ height: '185px', objectFit: 'cover' }}
        />
      </div>

      <div className="card-body px-1 pt-2 pb-1 d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center small text-muted mb-1">
          <span style={{ fontSize: '0.75rem' }}>{product.category_name}</span>
          <span className="fw-semibold text-dark" style={{ fontSize: '0.75rem' }}>
            <i className="bi bi-star-fill text-warning me-1"></i>
            {product.rating}
          </span>
        </div>

        <h6
          role="button"
          onClick={() => onQuickView(product)}
          className="fw-bold mb-1 text-truncate"
          style={{ fontSize: '0.9rem' }}
        >
          {product.name}
        </h6>

        <div className="mt-auto d-flex justify-content-between align-items-center pt-1">
          <div>
            <div className="fw-bold text-brand-green" style={{ fontSize: '0.88rem' }}>
              {formatKES(product.price)}
            </div>
            {product.old_price && (
              <small className="text-muted text-decoration-line-through d-block" style={{ fontSize: '0.72rem' }}>
                {formatKES(product.old_price)}
              </small>
            )}
          </div>
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="btn btn-sm rounded-circle bg-brand-cream text-brand-green border"
            title="Add to Bag"
          >
            <i className="bi bi-bag-plus"></i>
          </button>
        </div>
      </div>
    </div>
  );
}