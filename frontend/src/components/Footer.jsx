import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-brand-green text-white pt-5 pb-3">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-secondary">
          <div className="col-lg-4">
            <h5 className="fw-bold d-flex align-items-center gap-2">
              <i className="bi bi-flower1 text-brand-gold"></i> Beauty Shop
            </h5>
            <p className="small text-white-50 mt-2">
              Clean, botanical-powered skincare, makeup, and hair care crafted to elevate your daily self-care routine.
            </p>
            <div className="d-flex gap-3 fs-5 mt-3">
              <i className="bi bi-facebook"></i>
              <i className="bi bi-twitter-x"></i>
              <i className="bi bi-instagram"></i>
              <i className="bi bi-youtube"></i>
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="fw-bold mb-3">Company</h6>
            <ul className="list-unstyled small text-white-50 d-flex flex-column gap-2">
              <li><a href="/#about" className="text-white-50 text-decoration-none">About Us</a></li>
              <li><Link to="/shop" className="text-white-50 text-decoration-none">Shop All</Link></li>
              <li><a href="/#blogs" className="text-white-50 text-decoration-none">Blog</a></li>
              <li>Contact Us</li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="fw-bold mb-3">Customer Services</h6>
            <ul className="list-unstyled small text-white-50 d-flex flex-column gap-2">
              <li>My Account</li>
              <li>Shipping &amp; Delivery</li>
              <li>Returns</li>
              <li><a href="/#faq" className="text-white-50 text-decoration-none">FAQ</a></li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="fw-bold mb-3">Our Information</h6>
            <ul className="list-unstyled small text-white-50 d-flex flex-column gap-2">
              <li>Privacy Policy</li>
              <li>Terms &amp; Condition</li>
              <li>Return Policy</li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="fw-bold mb-3">Contact Info</h6>
            <ul className="list-unstyled small text-white-50 d-flex flex-column gap-2">
              <li>+254 712 345 678</li>
              <li>hello@beautyshop.co.ke</li>
              <li>Kimathi Street, Nairobi, Kenya</li>
            </ul>
          </div>
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center pt-3 small text-white-50">
          <span>Copyright © 2026 Beauty Shop. All Rights Reserved.</span>
          <span>English | KES</span>
        </div>
      </div>
    </footer>
  );
}