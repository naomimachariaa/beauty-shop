const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

function getAuthHeaders() {
  const token = localStorage.getItem('beauty_token');
  return token ? { Authorization: `Token ${token}` } : {};
}

export function formatKES(amount) {
  return `KES ${Number(amount || 0).toLocaleString('en-KE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export async function fetchHomeData() {
  const res = await fetch(`${API_BASE}/home/`);
  if (!res.ok) throw new Error('Failed to load store data');
  return res.json();
}

export async function fetchProducts(category = 'All', search = '') {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.append('category', category);
  if (search) params.append('search', search);
  const res = await fetch(`${API_BASE}/products/?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to filter products');
  return res.json();
}

export async function createProduct(formData) {
  const res = await fetch(`${API_BASE}/products/`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
    },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      data.detail ||
        data.name?.[0] ||
        data.price?.[0] ||
        data.category?.[0] ||
        'Could not save product. Admin sign-in required.'
    );
  }
  return data;
}

export async function deleteProduct(productId) {
  const res = await fetch(`${API_BASE}/products/${productId}/`, {
    method: 'DELETE',
    headers: {
      ...getAuthHeaders(),
    },
  });
  if (!res.ok) throw new Error('Failed to delete product. Admin sign-in required.');
}

export async function registerCustomer(payload) {
  const res = await fetch(`${API_BASE}/auth/register/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Registration failed.');
  return data;
}

export async function loginCustomer(payload) {
  const res = await fetch(`${API_BASE}/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.status === 429) {
    throw new Error('Too many login attempts. Please wait 1 minute and try again.');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Sign in failed.');
  return data;
}

export async function loginStaff(payload) {
  const res = await fetch(`${API_BASE}/auth/staff-login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.status === 429) {
    throw new Error('Too many login attempts. Please wait 1 minute and try again.');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Staff sign in failed.');
  return data;
}

export async function checkoutWithMpesa(payload) {
  const res = await fetch(`${API_BASE}/orders/checkout/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      data.error ||
        data.phone_number?.[0] ||
        data.customer_name?.[0] ||
        'M-Pesa checkout failed.'
    );
  }
  return data;
}

export async function checkOrderStatus(orderNumber) {
  const res = await fetch(`${API_BASE}/orders/${orderNumber}/status/`);
  if (!res.ok) throw new Error('Could not check payment status');
  return res.json();
}

export async function simulateMpesaConfirm(orderNumber) {
  const res = await fetch(`${API_BASE}/orders/${orderNumber}/simulate-pay/`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Could not confirm simulated payment');
  return res.json();
}

export async function subscribeNewsletter(email) {
  const res = await fetch(`${API_BASE}/subscribe/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.email?.[0] || 'Could not subscribe email.');
  }
  return data;
}