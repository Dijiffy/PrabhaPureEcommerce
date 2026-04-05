const BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api';

const getToken = () => localStorage.getItem('prabha_token');
const getAdminToken = () => localStorage.getItem('prabha_admin_token');

const headers = (token?: string) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {})
});

async function req(method: string, path: string, body?: any, token?: string) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: headers(token),
    body: body ? JSON.stringify(body) : undefined
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  getProducts: () => req('GET', '/products'),
  getProduct: (id: string) => req('GET', `/products/${id}`),
  createProduct: (data: any) => req('POST', '/products', data, getAdminToken()!),
  updateProduct: (id: string, data: any) => req('PUT', `/products/${id}`, data, getAdminToken()!),
  deleteProduct: (id: string) => req('DELETE', `/products/${id}`, undefined, getAdminToken()!),
  addReview: (productId: string, data: any) => req('POST', `/products/${productId}/reviews`, data),

  login: (email: string, password: string) => req('POST', '/auth/login', { email, password }),
  signup: (data: any) => req('POST', '/auth/signup', data),
  googleLogin: (credential: string) => req('POST', '/auth/google', { credential }),
  adminLogin: (email: string, password: string) => req('POST', '/auth/admin/login', { email, password }),
  getMe: () => req('GET', '/auth/me', undefined, getToken()!),
  updateMe: (data: any) => req('PUT', '/auth/me', data, getToken()!),

  getOrders: () => req('GET', '/orders', undefined, getAdminToken()!),
  getMyOrders: () => req('GET', '/orders/my', undefined, getToken()!),
  createOrder: (data: any) => req('POST', '/orders', data, getToken() || undefined),
  updateOrderStatus: (id: string, status: string) => req('PATCH', `/orders/${id}/status`, { status }, getAdminToken()!),
  updateOrderTracking: (id: string, trackingNumber: string) => req('PATCH', `/orders/${id}/tracking`, { trackingNumber }, getAdminToken()!),

  getPayments: () => req('GET', '/payments', undefined, getAdminToken()!),

  getDiscounts: () => req('GET', '/discounts'),
  setDiscount: (productId: string, percentage: number) => req('PUT', `/discounts/${productId}`, { percentage }, getAdminToken()!),
  removeDiscount: (productId: string) => req('DELETE', `/discounts/${productId}`, undefined, getAdminToken()!),

  getAnalytics: () => req('GET', '/analytics', undefined, getAdminToken()!),

  getUsers: () => req('GET', '/users', undefined, getAdminToken()!),
  getUser: (id: number) => req('GET', `/users/${id}`, undefined, getAdminToken()!),

  getAddresses: () => req('GET', '/addresses', undefined, getToken()!),
  addAddress: (data: any) => req('POST', '/addresses', data, getToken()!),
  updateAddress: (id: number, data: any) => req('PUT', `/addresses/${id}`, data, getToken()!),
  deleteAddress: (id: number) => req('DELETE', `/addresses/${id}`, undefined, getToken()!),
  setDefaultAddress: (id: number) => req('PATCH', `/addresses/${id}/default`, {}, getToken()!),
};
