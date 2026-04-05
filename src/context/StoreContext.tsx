import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Product, ProductVariant } from '../data/products';
import { Order, OrderStatus, Payment } from '../data/adminData';
import { api } from '../api';

export interface CartItem extends Product {
  cartItemId: string;
  quantity: number;
  selectedVariant?: ProductVariant;
}

interface StoreContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, variant?: ProductVariant) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  cartTotal: number;
  cartCount: number;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;

  wishlist: Product[];
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  // Products from API
  products: Product[];
  productsLoading: boolean;
  refreshProducts: () => void;

  // Auth
  isAdmin: boolean;
  adminLogin: (email: string, password: string) => Promise<boolean>;
  adminLogout: () => void;
  isLoggedIn: boolean;
  userLogin: (email: string, password: string) => Promise<boolean>;
  userSignup: (data: any) => Promise<boolean>;
  googleLogin: (credential: string) => Promise<boolean>;
  userLogout: () => void;
  currentUser: any;

  // Admin: Orders
  orders: Order[];
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  updateOrderTracking: (orderId: string, trackingNumber: string) => Promise<void>;
  refreshOrders: () => void;

  // Admin: Payments
  payments: Payment[];
  refreshPayments: () => void;

  // Admin: Discounts
  discounts: Record<string, number>;
  setProductDiscount: (productId: string, discount: number) => Promise<void>;
  removeProductDiscount: (productId: string) => Promise<void>;

  // Admin: Products
  adminProducts: Product[];
  addAdminProduct: (product: Product) => Promise<void>;
  updateAdminProduct: (product: Product) => Promise<void>;
  deleteAdminProduct: (productId: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [discounts, setDiscounts] = useState<Record<string, number>>({});
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [adminProducts] = useState<Product[]>([]);

  const [isAdmin, setIsAdmin] = useState(() => !!localStorage.getItem('prabha_admin_token'));
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('prabha_token'));
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Load cart/wishlist from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('prabha_cart');
    const savedWishlist = localStorage.getItem('prabha_wishlist');
    if (savedCart) setCart(JSON.parse(savedCart));
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
  }, []);

  useEffect(() => { localStorage.setItem('prabha_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('prabha_wishlist', JSON.stringify(wishlist)); }, [wishlist]);

  // Fetch products + discounts
  const refreshProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const [prods, discs] = await Promise.all([api.getProducts(), api.getDiscounts()]);
      setProducts(prods);
      setDiscounts(discs);
    } catch (e) {
      console.error('Failed to load products', e);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => { refreshProducts(); }, [refreshProducts]);

  // Load current user if logged in
  useEffect(() => {
    if (isLoggedIn) {
      api.getMe().then(setCurrentUser).catch((err) => {
        // Only logout if token is actually invalid (401), not on network errors
        if (err.message === 'Invalid token' || err.message === 'No token') {
          localStorage.removeItem('prabha_token');
          setIsLoggedIn(false);
        }
      });
    }
  }, [isLoggedIn]);

  // Admin: load orders + payments when admin
  const refreshOrders = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (e) { console.error(e); }
  }, [isAdmin]);

  const refreshPayments = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const data = await api.getPayments();
      setPayments(data);
    } catch (e) { console.error(e); }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      refreshOrders();
      refreshPayments();
    }
  }, [isAdmin, refreshOrders, refreshPayments]);

  // Cart
  const addToCart = (product: Product, quantity = 1, variant?: ProductVariant) => {
    setCart(prev => {
      const cartItemId = variant ? `${product.id}-${variant.id}` : product.id;
      const existing = prev.find(item => item.cartItemId === cartItemId);
      if (existing) return prev.map(item => item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + quantity } : item);
      return [...prev, { ...product, cartItemId, quantity, selectedVariant: variant }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (cartItemId: string) => setCart(prev => prev.filter(item => item.cartItemId !== cartItemId));

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) { removeFromCart(cartItemId); return; }
    setCart(prev => prev.map(item => item.cartItemId === cartItemId ? { ...item, quantity } : item));
  };

  // Wishlist
  const addToWishlist = (product: Product) => setWishlist(prev => prev.some(i => i.id === product.id) ? prev : [...prev, product]);
  const removeFromWishlist = (productId: string) => setWishlist(prev => prev.filter(i => i.id !== productId));
  const isInWishlist = (productId: string) => wishlist.some(i => i.id === productId);

  // Auth
  const adminLogin = async (email: string, password: string): Promise<boolean> => {
    try {
      const { token } = await api.adminLogin(email, password);
      localStorage.setItem('prabha_admin_token', token);
      setIsAdmin(true);
      return true;
    } catch { return false; }
  };

  const adminLogout = () => {
    localStorage.removeItem('prabha_admin_token');
    setIsAdmin(false);
    setOrders([]);
    setPayments([]);
  };

  const userLogin = async (email: string, password: string): Promise<boolean> => {
    try {
      const { token, user } = await api.login(email, password);
      localStorage.setItem('prabha_token', token);
      setIsLoggedIn(true);
      setCurrentUser(user);
      return true;
    } catch { return false; }
  };

  const userSignup = async (data: any): Promise<boolean> => {
    try {
      const { token, user } = await api.signup(data);
      localStorage.setItem('prabha_token', token);
      setIsLoggedIn(true);
      setCurrentUser(user);
      return true;
    } catch { return false; }
  };

  const googleLogin = async (credential: string): Promise<boolean> => {
    try {
      const { token, user } = await api.googleLogin(credential);
      localStorage.setItem('prabha_token', token);
      setIsLoggedIn(true);
      setCurrentUser(user);
      return true;
    } catch { return false; }
  };

  const userLogout = () => {
    localStorage.removeItem('prabha_token');
    setIsLoggedIn(false);
    setCurrentUser(null);
  };

  // Orders
  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    await api.updateOrderStatus(orderId, status);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o));
  };

  const updateOrderTracking = async (orderId: string, trackingNumber: string) => {
    await api.updateOrderTracking(orderId, trackingNumber);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, trackingNumber, updatedAt: new Date().toISOString() } : o));
  };

  // Discounts
  const setProductDiscount = async (productId: string, discount: number) => {
    await api.setDiscount(productId, discount);
    setDiscounts(prev => ({ ...prev, [productId]: discount }));
  };

  const removeProductDiscount = async (productId: string) => {
    await api.removeDiscount(productId);
    setDiscounts(prev => { const next = { ...prev }; delete next[productId]; return next; });
  };

  // Admin Products
  const addAdminProduct = async (product: Product) => {
    await api.createProduct(product);
    await refreshProducts();
  };

  const updateAdminProduct = async (product: Product) => {
    await api.updateProduct(product.id, product);
    await refreshProducts();
  };

  const deleteAdminProduct = async (productId: string) => {
    await api.deleteProduct(productId);
    await refreshProducts();
  };

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <StoreContext.Provider value={{
      cart, addToCart, removeFromCart, updateQuantity, cartTotal, cartCount, isCartOpen, setIsCartOpen,
      wishlist, addToWishlist, removeFromWishlist, isInWishlist,
      products, productsLoading, refreshProducts,
      isAdmin, adminLogin, adminLogout,
      isLoggedIn, userLogin, userSignup, googleLogin, userLogout, currentUser,
      orders, updateOrderStatus, updateOrderTracking, refreshOrders,
      payments, refreshPayments,
      discounts, setProductDiscount, removeProductDiscount,
      adminProducts, addAdminProduct, updateAdminProduct, deleteAdminProduct,
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within a StoreProvider');
  return context;
};
