import React, { useEffect, useState } from 'react';
import {
  checkoutWithMpesa,
  checkOrderStatus,
  simulateMpesaConfirm,
  formatKES,
} from '../api';

export default function MpesaCheckoutModal({
  show,
  onClose,
  cart,
  totalAmount,
  currentUser,
  onOrderSuccess,
}) {
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeOrder, setActiveOrder] = useState(null);
  const [stkMode, setStkMode] = useState('DARAJA');
  const [promptMessage, setPromptMessage] = useState('');

  // Auto-fill signed-in user's full name and M-Pesa phone number
  useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.full_name || '');
      setPhoneNumber((prev) => prev || currentUser.phone_number || '');
    }
  }, [currentUser, show]);

  // Poll order status every 3 seconds while waiting for M-Pesa PIN confirmation
  useEffect(() => {
    if (!activeOrder || activeOrder.status === 'PAID' || activeOrder.status === 'FAILED') {
      return;
    }

    let attempts = 0;
    const maxAttempts = 30; // Stop polling after 90 seconds

    const interval = setInterval(async () => {
      attempts += 1;
      if (attempts > maxAttempts) {
        clearInterval(interval);
        setActiveOrder((prev) => (prev ? { ...prev, status: 'FAILED' } : null));
        return;
      }

      try {
        const updated = await checkOrderStatus(activeOrder.order_number);
        setActiveOrder(updated);
        if (updated.status === 'PAID') {
          onOrderSuccess();
        }
      } catch (err) {
        console.error(err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [activeOrder, onOrderSuccess]);

  if (!show) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await checkoutWithMpesa({
        customer_name: customerName,
        phone_number: phoneNumber,
        delivery_location: deliveryLocation,
        items: cart.map((item) => ({
          product_id: item.id,
          quantity: item.qty,
        })),
      });
      setActiveOrder(res.order);
      setStkMode(res.mode || 'DARAJA');
      setPromptMessage(res.message);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulateConfirm = async () => {
    if (!activeOrder) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await simulateMpesaConfirm(activeOrder.order_number);
      setActiveOrder(res.order);
      onOrderSuccess();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setActiveOrder(null);
    setErrorMsg('');
    setPromptMessage('');
    onClose();
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(11, 46, 27, 0.55)', zIndex: 1060 }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
          <div className="modal-header bg-brand-green text-white">
            <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
              <i className="bi bi-phone-vibrate text-brand-gold"></i> Lipa Na M-Pesa Checkout
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={handleResetAndClose}
              aria-label="Close"
            ></button>
          </div>

          <div className="modal-body p-4">
            {/* Step 1: Customer & M-Pesa Payment Form */}
            {!activeOrder && (
              <form onSubmit={handleSubmit}>
                <div className="bg-brand-cream rounded-3 p-3 mb-3 d-flex justify-content-between align-items-center">
                  <span className="small text-muted">
                    Total Payable ({cart.reduce((sum, i) => sum + i.qty, 0)} items)
                  </span>
                  <span className="fw-bold fs-5 text-brand-green">{formatKES(totalAmount)}</span>
                </div>

                {/* Payment Method Options */}
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Payment Method</label>
                  <div className="d-flex flex-column gap-2">
                    <div className="border border-success rounded-3 p-2 px-3 bg-brand-cream d-flex justify-content-between align-items-center">
                      <span className="small fw-semibold text-brand-green">
                        <i className="bi bi-phone-vibrate me-2"></i>M-Pesa STK Push
                      </span>
                      <span className="badge bg-success">Active</span>
                    </div>
                    <div className="border rounded-3 p-2 px-3 bg-light text-muted d-flex justify-content-between align-items-center opacity-75">
                      <span className="small">
                        <i className="bi bi-bank me-2"></i>Bank Transfer
                      </span>
                      <span className="badge bg-secondary-subtle text-secondary">Coming Soon</span>
                    </div>
                    <div className="border rounded-3 p-2 px-3 bg-light text-muted d-flex justify-content-between align-items-center opacity-75">
                      <span className="small">
                        <i className="bi bi-credit-card me-2"></i>Credit / Debit Card
                      </span>
                      <span className="badge bg-secondary-subtle text-secondary">Coming Soon</span>
                    </div>
                  </div>
                </div>

                {errorMsg && <div className="alert alert-danger py-2 small">{errorMsg}</div>}

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Full Name</label>
                  <input
                    type="text"
                    required
                    className="form-control rounded-3"
                    placeholder="e.g. Wanjiku Kamau"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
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
                  <small className="text-muted" style={{ fontSize: '0.75rem' }}>
                    An STK push prompt will be sent to this Safaricom number.
                  </small>
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold">Delivery Location / Drop-off</label>
                  <input
                    type="text"
                    required
                    className="form-control rounded-3"
                    placeholder="e.g. Kilimani, Yaya Centre / Westlands"
                    value={deliveryLocation}
                    onChange={(e) => setDeliveryLocation(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || cart.length === 0}
                  className="btn btn-brand w-100 py-2"
                >
                  {submitting ? (
                    <span>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Sending M-Pesa Prompt...
                    </span>
                  ) : (
                    <span>
                      Pay {formatKES(totalAmount)} via M-Pesa <i className="bi bi-arrow-right ms-1"></i>
                    </span>
                  )}
                </button>
              </form>
            )}

            {/* Step 2: Waiting for M-Pesa PIN Entry */}
            {activeOrder && activeOrder.status === 'PENDING_PAYMENT' && (
              <div className="text-center py-3">
                <div className="spinner-grow text-success mb-3" role="status"></div>
                <h5 className="fw-bold text-brand-green">Check Your Phone</h5>
                <p className="small text-muted mb-2">{promptMessage}</p>
                <div className="badge bg-brand-cream text-dark border px-3 py-2 mb-3">
                  Order Ref: <strong>{activeOrder.order_number}</strong> •{' '}
                  {formatKES(activeOrder.total_amount)}
                </div>

                {errorMsg && <div className="alert alert-danger py-2 small">{errorMsg}</div>}

                {(stkMode === 'SIMULATED' || stkMode === 'SIMULATION') && (
                  <div className="alert alert-warning small text-start mt-2">
                    <strong>Sandbox Local Mode:</strong> Since live Daraja keys/ngrok aren&apos;t
                    active yet, click below to simulate entering your M-Pesa PIN:
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleSimulateConfirm}
                      className="btn btn-success btn-sm w-100 mt-2 fw-semibold"
                    >
                      <i className="bi bi-check-circle me-1"></i> Simulate M-Pesa PIN Confirmed
                    </button>
                  </div>
                )}

                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setActiveOrder(null)}
                    className="btn btn-outline-secondary btn-sm rounded-pill px-4"
                  >
                    Cancel / Re-enter Number
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Payment Confirmed Receipt */}
            {activeOrder && activeOrder.status === 'PAID' && (
              <div className="text-center py-2">
                <div
                  className="rounded-circle bg-success text-white d-inline-flex align-items-center justify-content-center mb-3"
                  style={{ width: '64px', height: '64px' }}
                >
                  <i className="bi bi-check-lg fs-1"></i>
                </div>
                <h4 className="fw-bold text-brand-green">Payment Successful!</h4>
                <p className="small text-muted mb-3">
                  Thank you, <strong>{activeOrder.customer_name}</strong>! Your beauty order is
                  confirmed and being packed for delivery to{' '}
                  <strong>{activeOrder.delivery_location}</strong>.
                </p>

                <div className="bg-brand-cream rounded-3 p-3 text-start small mb-4">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Order Number:</span>
                    <strong>{activeOrder.order_number}</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">M-Pesa Receipt:</span>
                    <strong className="text-success">{activeOrder.mpesa_receipt}</strong>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Amount Paid:</span>
                    <strong>{formatKES(activeOrder.total_amount)}</strong>
                  </div>
                </div>

                <button type="button" onClick={handleResetAndClose} className="btn btn-brand w-100">
                  Continue Shopping
                </button>
              </div>
            )}

            {/* Step 4: Payment Failed / Cancelled */}
            {activeOrder && activeOrder.status === 'FAILED' && (
              <div className="text-center py-3">
                <i className="bi bi-x-circle-fill text-danger display-4 mb-2 d-block"></i>
                <h5 className="fw-bold">Payment Cancelled or Failed</h5>
                <p className="small text-muted">The M-Pesa transaction was not completed.</p>
                <button
                  type="button"
                  onClick={() => setActiveOrder(null)}
                  className="btn btn-brand btn-sm px-4"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}