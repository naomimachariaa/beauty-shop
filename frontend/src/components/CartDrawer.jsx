import React from 'react';
import { formatKES } from '../api';

export default function CartDrawer({
  cart,
  cartCount,
  cartTotal,
  onUpdateQty,
  onRemoveItem,
  onOpenCheckout,
}) {
  return (
    <div className="offcanvas offcanvas-end" tabIndex="-1" id="cartDrawer">
      <div className="offcanvas-header border-bottom">
        <h5 className="offcanvas-title fw-bold text-brand-green">
          Your Beauty Bag ({cartCount})
        </h5>
        <button type="button" className="btn-close" data-bs-dismiss="offcanvas"></button>
      </div>
      <div className="offcanvas-body d-flex flex-column">
        {cart.length === 0 ? (
          <p className="text-muted text-center my-auto">Your beauty bag is currently empty.</p>
        ) : (
          <>
            <div className="flex-grow-1 overflow-auto">
              {cart.map((item) => (
                <div key={item.id} className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="rounded-3"
                    style={{ width: '58px', height: '58px', objectFit: 'cover' }}
                  />
                  <div className="flex-grow-1">
                    <h6 className="fw-bold mb-1 small">{item.name}</h6>
                    <div className="small text-brand-green fw-semibold mb-1">
                      {formatKES(Number(item.price) * item.qty)}
                    </div>
                    <div className="btn-group btn-group-sm">
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => onUpdateQty(item.id, -1)}
                      >
                        -
                      </button>
                      <span className="btn btn-light disabled fw-bold">{item.qty}</span>
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => onUpdateQty(item.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => onRemoveItem(item.id)}
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              ))}
            </div>
            <div className="border-top pt-3">
              <div className="d-flex justify-content-between fw-bold mb-3">
                <span>Total</span>
                <span className="text-brand-green fs-5">{formatKES(cartTotal)}</span>
              </div>
              <button
                type="button"
                data-bs-dismiss="offcanvas"
                onClick={onOpenCheckout}
                className="btn btn-brand w-100 py-2"
              >
                Pay with M-Pesa <i className="bi bi-phone-vibrate ms-1"></i>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}