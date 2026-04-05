import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Package, Heart, MapPin, LogOut, Shield, Bell, CreditCard, Camera, Plus, Edit2, Trash2, X, Lock, Smartphone, Check, AlertCircle, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';

const EMPTY_ADDR = { label: 'Home', full_name: '', street: '', city: '', state: '', zip: '', country: 'India', phone: '', is_default: false };

export const Account = () => {
  const navigate = useNavigate();
  const { wishlist, removeFromWishlist, addToCart, userLogout, currentUser, isLoggedIn } = useStore();
  const [activeSection, setActiveSection] = useState('profile');
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [profileForm, setProfileForm] = useState({ first_name: '', last_name: '', phone: '' });
  const [profileSaved, setProfileSaved] = useState(false);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [addrForm, setAddrForm] = useState<any>(EMPTY_ADDR);
  const [editingAddr, setEditingAddr] = useState<any>(null);
  const [addrLoading, setAddrLoading] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) { navigate('/login'); return; }
    if (currentUser) {
      setProfileForm({ first_name: currentUser.first_name || '', last_name: currentUser.last_name || '', phone: currentUser.phone || '' });
    }
  }, [currentUser, isLoggedIn]);

  useEffect(() => {
    if (activeSection === 'orders' && isLoggedIn) {
      api.getMyOrders().then(setMyOrders).catch(console.error);
    }
    if (activeSection === 'addresses' && isLoggedIn) {
      api.getAddresses().then(setAddresses).catch(console.error);
    }
  }, [activeSection, isLoggedIn]);

  const openAddAddr = () => { setEditingAddr(null); setAddrForm(EMPTY_ADDR); setIsAddingAddress(true); };
  const openEditAddr = (addr: any) => { setEditingAddr(addr); setAddrForm({ ...addr }); setIsAddingAddress(true); };

  const handleAddrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrLoading(true);
    try {
      if (editingAddr) {
        const updated = await api.updateAddress(editingAddr.id, addrForm);
        setAddresses(prev => prev.map(a => a.id === updated.id ? updated : a));
      } else {
        const created = await api.addAddress(addrForm);
        if (addrForm.is_default) setAddresses(prev => prev.map(a => ({ ...a, is_default: false })));
        setAddresses(prev => [created, ...prev]);
      }
      setIsAddingAddress(false);
    } catch (e) { console.error(e); }
    finally { setAddrLoading(false); }
  };

  const handleDeleteAddr = async (id: number) => {
    if (!window.confirm('Delete this address?')) return;
    await api.deleteAddress(id);
    setAddresses(prev => prev.filter(a => a.id !== id));
  };

  const handleSetDefault = async (id: number) => {
    await api.setDefaultAddress(id);
    setAddresses(prev => prev.map(a => ({ ...a, is_default: a.id === id })));
  };

  const handleLogout = () => { userLogout(); navigate('/'); };

  const handleProfileSave = async () => {
    try {
      await api.updateMe(profileForm);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2000);
    } catch (e) { console.error(e); }
  };

  const menuItems = [
    { id: 'profile', label: 'Profile', icon: User, color: 'text-brand-purple', bgColor: 'bg-brand-purple/10' },
    { id: 'orders', label: 'Orders', icon: Package, color: 'text-brand-blue', bgColor: 'bg-brand-blue/10' },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, color: 'text-brand-pink', bgColor: 'bg-brand-pink/10' },
    { id: 'addresses', label: 'Addresses', icon: MapPin, color: 'text-brand-orange', bgColor: 'bg-brand-orange/10' },
    { id: 'payments', label: 'Payments', icon: CreditCard, color: 'text-brand-yellow', bgColor: 'bg-brand-yellow/10' },
    { id: 'security', label: 'Security', icon: Shield, color: 'text-emerald-500', bgColor: 'bg-emerald-50' },
    { id: 'notifications', label: 'Notifications', icon: Bell, color: 'text-indigo-500', bgColor: 'bg-indigo-50' },
  ];

  const inputClass = "w-full px-5 py-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-purple/20 focus:border-brand-purple focus:bg-white transition-all";

  const STATUS_COLORS: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    processing: 'bg-blue-100 text-blue-700',
    shipped: 'bg-purple-100 text-purple-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <div className="bg-stone-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* Sidebar */}
          <div className="w-full lg:w-80 flex-shrink-0">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100 sticky top-24">
              <div className="flex flex-col items-center text-center mb-10">
                <div className="relative group mb-4">
                  <div className="w-24 h-24 bg-gradient-to-tr from-brand-purple to-brand-pink rounded-full p-1 shadow-lg">
                    <div className="w-full h-full bg-white rounded-full flex items-center justify-center overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200" alt="Profile" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <button className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-md border border-stone-100 text-stone-600 hover:text-brand-purple transition-colors"><Camera size={16} /></button>
                </div>
                <h2 className="text-xl font-bold text-stone-900">{currentUser ? `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim() || 'User' : 'User'}</h2>
                <p className="text-sm text-stone-500">{currentUser?.email}</p>
              </div>

              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button key={item.id} onClick={() => setActiveSection(item.id)}
                      className={`flex items-center w-full px-4 py-3 rounded-xl font-medium transition-all ${activeSection === item.id ? 'bg-stone-100 text-stone-900' : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'}`}>
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg ${item.bgColor} ${item.color}`}><Icon size={18} /></div>
                          <span>{item.label}</span>
                        </div>
                        {activeSection === item.id && <motion.div layoutId="active-indicator" className="w-1.5 h-1.5 rounded-full bg-brand-purple" />}
                      </div>
                    </button>
                  );
                })}
                <div className="pt-4 mt-4 border-t border-stone-100">
                  <button onClick={() => setShowLogoutConfirm(true)} className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl font-medium transition-colors">
                    <div className="p-2 rounded-lg bg-red-50"><LogOut size={18} /></div>
                    <span>Log out</span>
                  </button>
                </div>
              </nav>
            </div>
          </div>

          {/* Logout Modal */}
          <AnimatePresence>
            {showLogoutConfirm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm">
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-stone-100">
                  <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500"><AlertCircle size={32} /></div>
                  <h3 className="text-xl font-bold text-stone-900 text-center mb-2">Confirm Logout</h3>
                  <p className="text-stone-500 text-center mb-8">Are you sure you want to log out?</p>
                  <div className="flex flex-col space-y-3">
                    <button onClick={handleLogout} className="w-full py-3 bg-red-600 text-white rounded-full font-bold hover:bg-red-700 transition-colors">Yes, Log out</button>
                    <button onClick={() => setShowLogoutConfirm(false)} className="w-full py-3 bg-stone-100 text-stone-600 rounded-full font-bold hover:bg-stone-200 transition-colors">Cancel</button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Main Content */}
          <div className="flex-1 space-y-8">
            <AnimatePresence mode="wait">

              {/* Profile */}
              {activeSection === 'profile' && (
                <motion.div key="profile" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="bg-white rounded-3xl p-8 lg:p-10 shadow-sm border border-stone-100">
                  <div className="mb-8">
                    <h1 className="text-3xl font-serif font-bold text-stone-900">Account Details</h1>
                    <p className="text-stone-500 mt-1">Manage your personal information.</p>
                  </div>
                  <div className="space-y-6 max-w-3xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-stone-700 ml-1">First Name</label>
                        <input type="text" value={profileForm.first_name} onChange={e => setProfileForm(f => ({ ...f, first_name: e.target.value }))} className={inputClass} placeholder="First name" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-stone-700 ml-1">Last Name</label>
                        <input type="text" value={profileForm.last_name} onChange={e => setProfileForm(f => ({ ...f, last_name: e.target.value }))} className={inputClass} placeholder="Last name" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-stone-700 ml-1">Email Address</label>
                      <input type="email" value={currentUser?.email || ''} disabled className={`${inputClass} opacity-60 cursor-not-allowed`} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-stone-700 ml-1">Phone Number</label>
                      <input type="tel" value={profileForm.phone} onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} className={inputClass} placeholder="+91 00000 00000" />
                    </div>
                    <div className="pt-2 flex items-center space-x-4">
                      <button onClick={handleProfileSave} className="px-10 py-4 bg-stone-900 text-white rounded-full font-bold hover:bg-stone-800 transition-all shadow-lg flex items-center gap-2">
                        {profileSaved ? <><Check size={16} /> Saved!</> : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Orders */}
              {activeSection === 'orders' && (
                <motion.div key="orders" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="bg-white rounded-3xl p-8 lg:p-10 shadow-sm border border-stone-100">
                  <h2 className="text-3xl font-serif font-bold text-stone-900 mb-8">Order History</h2>
                  {myOrders.length === 0 ? (
                    <div className="text-center py-20 border-2 border-dashed border-stone-100 rounded-3xl bg-stone-50/50">
                      <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm"><Package size={40} className="text-brand-blue" /></div>
                      <h3 className="text-xl font-bold text-stone-900 mb-2">No orders yet</h3>
                      <p className="text-stone-500 mb-8 max-w-xs mx-auto">Start exploring our collections!</p>
                      <Link to="/shop" className="inline-flex items-center px-8 py-3 bg-brand-purple text-white rounded-full font-bold hover:bg-brand-purple/90 transition-all shadow-lg shadow-brand-purple/20">Start Shopping</Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {myOrders.map(order => (
                        <div key={order.id} className="border border-stone-100 rounded-2xl p-6">
                          <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                            <div>
                              <p className="font-mono text-sm text-stone-500">{order.id}</p>
                              <p className="text-sm text-stone-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-stone-900">₹{order.total.toLocaleString('en-IN')}</p>
                              <span className={`text-xs font-bold px-2.5 py-1 rounded-full capitalize ${STATUS_COLORS[order.status] || 'bg-stone-100 text-stone-600'}`}>{order.status}</span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-3">
                            {order.items.map((item: any, i: number) => (
                              <div key={i} className="flex items-center gap-2 bg-stone-50 rounded-xl px-3 py-2">
                                <img src={item.productImage} alt={item.productName} className="w-8 h-8 rounded-lg object-cover" />
                                <span className="text-xs font-medium text-stone-700">{item.productName} x{item.quantity}</span>
                              </div>
                            ))}
                          </div>
                          {order.trackingNumber && <p className="mt-3 text-xs text-brand-purple font-mono">Tracking: {order.trackingNumber}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Wishlist */}
              {activeSection === 'wishlist' && (
                <motion.div key="wishlist" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="bg-white rounded-3xl p-8 lg:p-10 shadow-sm border border-stone-100">
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-serif font-bold text-stone-900">My Wishlist</h2>
                    <Link to="/shop" className="text-brand-purple font-bold hover:underline">Continue Shopping</Link>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {wishlist.length > 0 ? wishlist.map((item) => (
                      <div key={item.id} className="flex gap-4 group relative">
                        <div className="w-24 h-24 rounded-2xl overflow-hidden bg-stone-100 flex-shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        </div>
                        <div className="flex flex-col justify-center flex-1">
                          <h3 className="font-bold text-stone-900">{item.name}</h3>
                          <p className="text-stone-500">₹{item.price.toLocaleString('en-IN')}</p>
                          <div className="flex items-center gap-4 mt-2">
                            <button onClick={() => addToCart(item)} className="text-sm font-bold text-brand-purple hover:underline">Add to Cart</button>
                            <button onClick={() => removeFromWishlist(item.id)} className="text-sm text-stone-400 hover:text-red-500"><Trash2 size={14} /></button>
                          </div>
                        </div>
                      </div>
                    )) : (
                      <div className="col-span-full py-12 text-center bg-stone-50 rounded-3xl border border-dashed border-stone-200">
                        <Heart size={32} className="mx-auto text-stone-300 mb-3" />
                        <p className="text-stone-500">Your wishlist is empty.</p>
                        <Link to="/shop" className="text-brand-purple font-bold hover:underline mt-2 inline-block">Go to Shop</Link>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Addresses */}
              {activeSection === 'addresses' && (
                <motion.div key="addresses" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="bg-white rounded-3xl p-8 lg:p-10 shadow-sm border border-stone-100">
                  <AnimatePresence mode="wait">
                    {!isAddingAddress ? (
                      <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <div className="flex justify-between items-center mb-8">
                          <div>
                            <h2 className="text-3xl font-serif font-bold text-stone-900">My Addresses</h2>
                            <p className="text-stone-500 mt-1">Manage your shipping addresses.</p>
                          </div>
                          <button onClick={openAddAddr} className="flex items-center space-x-2 px-6 py-3 bg-stone-900 text-white rounded-full font-bold hover:bg-stone-800 transition-all">
                            <Plus size={18} /><span>Add New</span>
                          </button>
                        </div>
                        {addresses.length === 0 ? (
                          <div className="text-center py-16 border-2 border-dashed border-stone-100 rounded-3xl">
                            <MapPin size={40} className="mx-auto text-stone-300 mb-4" />
                            <p className="text-stone-500 mb-4">No addresses saved yet.</p>
                            <button onClick={openAddAddr} className="px-6 py-2 bg-stone-900 text-white rounded-full font-bold hover:bg-stone-800 transition-all">Add Address</button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {addresses.map(addr => (
                              <div key={addr.id} className={`relative p-6 rounded-2xl border-2 group ${addr.is_default ? 'border-brand-purple bg-brand-purple/5' : 'border-stone-100 bg-stone-50/50'}`}>
                                <div className="absolute top-4 right-4 flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button onClick={() => openEditAddr(addr)} className="p-2 bg-white rounded-lg shadow-sm text-stone-600 hover:text-brand-purple transition-colors"><Edit2 size={14} /></button>
                                  <button onClick={() => handleDeleteAddr(addr.id)} className="p-2 bg-white rounded-lg shadow-sm text-stone-600 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                                </div>
                                <div className="flex items-center space-x-2 mb-4">
                                  {addr.is_default && <span className="px-2 py-1 bg-brand-purple text-white text-[10px] font-bold uppercase tracking-wider rounded">Default</span>}
                                  <span className="text-sm font-bold text-stone-900">{addr.label}</span>
                                </div>
                                <div className="space-y-1 text-stone-600 text-sm">
                                  <p className="font-bold text-stone-900">{addr.full_name}</p>
                                  <p>{addr.street}</p>
                                  <p>{addr.city}, {addr.state} {addr.zip}</p>
                                  <p>{addr.country}</p>
                                  {addr.phone && <p className="pt-1">{addr.phone}</p>}
                                </div>
                                {!addr.is_default && (
                                  <button onClick={() => handleSetDefault(addr.id)} className="mt-4 text-xs text-brand-purple font-bold hover:underline">Set as Default</button>
                                )}
                              </div>
                            ))}
                            <button onClick={openAddAddr} className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-stone-200 hover:border-brand-purple hover:bg-stone-50 transition-all group">
                              <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center mb-3 group-hover:bg-brand-purple/10 group-hover:text-brand-purple transition-colors"><Plus size={24} /></div>
                              <span className="font-bold text-stone-900">Add New Address</span>
                            </button>
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div key="form" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                        <div className="flex items-center justify-between mb-8">
                          <h2 className="text-3xl font-serif font-bold text-stone-900">{editingAddr ? 'Edit Address' : 'Add New Address'}</h2>
                          <button onClick={() => setIsAddingAddress(false)} className="p-2 hover:bg-stone-100 rounded-full transition-colors"><X size={24} /></button>
                        </div>
                        <form onSubmit={handleAddrSubmit} className="space-y-5 max-w-2xl">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-stone-700">Label</label>
                              <select value={addrForm.label} onChange={e => setAddrForm((f: any) => ({ ...f, label: e.target.value }))} className={inputClass}>
                                <option>Home</option><option>Work</option><option>Other</option>
                              </select>
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-stone-700">Full Name *</label>
                              <input required type="text" value={addrForm.full_name} onChange={e => setAddrForm((f: any) => ({ ...f, full_name: e.target.value }))} className={inputClass} placeholder="Full Name" />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-semibold text-stone-700">Street Address *</label>
                            <input required type="text" value={addrForm.street} onChange={e => setAddrForm((f: any) => ({ ...f, street: e.target.value }))} className={inputClass} placeholder="123 Street, Apt 4" />
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-stone-700">City *</label>
                              <input required type="text" value={addrForm.city} onChange={e => setAddrForm((f: any) => ({ ...f, city: e.target.value }))} className={inputClass} placeholder="Mumbai" />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-stone-700">State *</label>
                              <input required type="text" value={addrForm.state} onChange={e => setAddrForm((f: any) => ({ ...f, state: e.target.value }))} className={inputClass} placeholder="MH" />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-semibold text-stone-700">PIN Code *</label>
                              <input required type="text" value={addrForm.zip} onChange={e => setAddrForm((f: any) => ({ ...f, zip: e.target.value }))} className={inputClass} placeholder="400001" />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-semibold text-stone-700">Phone</label>
                            <input type="tel" value={addrForm.phone} onChange={e => setAddrForm((f: any) => ({ ...f, phone: e.target.value }))} className={inputClass} placeholder="+91 00000 00000" />
                          </div>
                          <div className="flex items-center space-x-2">
                            <input type="checkbox" id="default-address" checked={addrForm.is_default} onChange={e => setAddrForm((f: any) => ({ ...f, is_default: e.target.checked }))} className="w-4 h-4 rounded border-stone-300 text-brand-purple focus:ring-brand-purple" />
                            <label htmlFor="default-address" className="text-sm text-stone-600">Set as default shipping address</label>
                          </div>
                          <div className="flex gap-4 pt-2">
                            <button type="submit" disabled={addrLoading} className="px-8 py-3 bg-stone-900 text-white rounded-full font-bold hover:bg-stone-800 transition-all disabled:opacity-60 flex items-center gap-2">
                              {addrLoading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                              {editingAddr ? 'Update Address' : 'Save Address'}
                            </button>
                            <button type="button" onClick={() => setIsAddingAddress(false)} className="px-8 py-3 bg-white text-stone-600 border border-stone-200 rounded-full font-bold hover:bg-stone-50 transition-all">Cancel</button>
                          </div>
                        </form>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* Payments */}
              {activeSection === 'payments' && (
                <motion.div key="payments" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="bg-white rounded-3xl p-8 lg:p-10 shadow-sm border border-stone-100">
                  <div className="flex justify-between items-center mb-8">
                    <div><h2 className="text-3xl font-serif font-bold text-stone-900">Payment Methods</h2><p className="text-stone-500 mt-1">Manage your saved cards.</p></div>
                    <button className="flex items-center space-x-2 px-6 py-3 bg-stone-900 text-white rounded-full font-bold hover:bg-stone-800 transition-all"><Plus size={18} /><span>Add New Card</span></button>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-6 rounded-2xl border border-stone-100 bg-stone-50/50">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-8 bg-stone-900 rounded flex items-center justify-center text-white font-bold text-[10px]">VISA</div>
                        <div><p className="font-bold text-stone-900">Visa ending in 4242</p><p className="text-sm text-stone-500">Expires 12/26 • Default</p></div>
                      </div>
                      <button className="text-stone-400 hover:text-stone-900 transition-colors"><Edit2 size={18} /></button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Security */}
              {activeSection === 'security' && (
                <motion.div key="security" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="bg-white rounded-3xl p-8 lg:p-10 shadow-sm border border-stone-100">
                  <h2 className="text-3xl font-serif font-bold text-stone-900 mb-8">Security Settings</h2>
                  <div className="space-y-8">
                    <div className="flex items-center justify-between py-6 border-b border-stone-100">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-stone-100 rounded-2xl text-stone-600"><Lock size={24} /></div>
                        <div><p className="font-bold text-stone-900">Password</p><p className="text-sm text-stone-500">Last changed 3 months ago</p></div>
                      </div>
                      <button className="px-6 py-2 border border-stone-200 rounded-full font-bold hover:bg-stone-50 transition-all">Change</button>
                    </div>
                    <div className="flex items-center justify-between py-6 border-b border-stone-100">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-stone-100 rounded-2xl text-stone-600"><Smartphone size={24} /></div>
                        <div><p className="font-bold text-stone-900">Two-Factor Authentication</p><p className="text-sm text-stone-500">Add an extra layer of security</p></div>
                      </div>
                      <button className="px-6 py-2 bg-emerald-50 text-emerald-600 rounded-full font-bold">Enabled</button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Notifications */}
              {activeSection === 'notifications' && (
                <motion.div key="notifications" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="bg-white rounded-3xl p-8 lg:p-10 shadow-sm border border-stone-100">
                  <h2 className="text-3xl font-serif font-bold text-stone-900 mb-8">Notification Preferences</h2>
                  <div className="space-y-6">
                    {[
                      { title: 'Order Updates', desc: 'Get notified about your order status and shipping', icon: Package },
                      { title: 'Promotions & Sales', desc: 'Be the first to know about new arrivals and special offers', icon: Heart },
                      { title: 'Account Activity', desc: 'Security alerts and account-related notifications', icon: Shield },
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-6 rounded-2xl border border-stone-100">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-stone-50 rounded-2xl text-stone-400"><item.icon size={24} /></div>
                          <div><p className="font-bold text-stone-900">{item.title}</p><p className="text-sm text-stone-500">{item.desc}</p></div>
                        </div>
                        <div className="flex gap-4">
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-[10px] uppercase font-bold text-stone-400">Email</span>
                            <button className="w-12 h-6 bg-brand-purple rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" /></button>
                          </div>
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-[10px] uppercase font-bold text-stone-400">Push</span>
                            <button className="w-12 h-6 bg-stone-200 rounded-full relative"><div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full" /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
