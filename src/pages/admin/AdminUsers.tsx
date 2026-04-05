import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { Users, ShoppingBag, TrendingUp, X, ChevronDown, ChevronUp, Package } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400',
  processing: 'bg-blue-500/20 text-blue-400',
  shipped: 'bg-purple-500/20 text-purple-400',
  delivered: 'bg-green-500/20 text-green-400',
  cancelled: 'bg-red-500/20 text-red-400',
};

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [userDetail, setUserDetail] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.getUsers().then(data => { setUsers(data); setLoading(false); }).catch(console.error);
  }, []);

  const openUser = async (user: any) => {
    setSelectedUser(user);
    setDetailLoading(true);
    setUserDetail(null);
    try {
      const data = await api.getUser(user.id);
      setUserDetail(data);
    } catch (e) { console.error(e); }
    finally { setDetailLoading(false); }
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = users.reduce((s, u) => s + u.totalSpent, 0);
  const totalOrders = users.reduce((s, u) => s + u.totalOrders, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Users</h2>
        <p className="text-white/40 text-sm mt-1">{users.length} registered customers</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Users', value: users.length, icon: <Users size={20} className="text-purple-400" />, color: 'bg-purple-500/20' },
          { label: 'Total Orders', value: totalOrders, icon: <ShoppingBag size={20} className="text-pink-400" />, color: 'bg-pink-500/20' },
          { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: <TrendingUp size={20} className="text-green-400" />, color: 'bg-green-500/20' },
        ].map((card, i) => (
          <div key={i} className="bg-white/4 border border-white/8 rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center mb-3`}>{card.icon}</div>
            <p className="text-2xl font-bold text-white">{card.value}</p>
            <p className="text-xs text-white/40 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Search by name or email..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 focus:outline-none focus:border-purple-500/50"
      />

      {/* Users Table */}
      <div className="bg-white/4 border border-white/8 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-white/2">
                <th className="text-left text-white/30 text-xs font-semibold py-3 px-4">User</th>
                <th className="text-left text-white/30 text-xs font-semibold py-3 px-4">Phone</th>
                <th className="text-left text-white/30 text-xs font-semibold py-3 px-4">Joined</th>
                <th className="text-left text-white/30 text-xs font-semibold py-3 px-4">Orders</th>
                <th className="text-left text-white/30 text-xs font-semibold py-3 px-4">Total Spent</th>
                <th className="text-left text-white/30 text-xs font-semibold py-3 px-4">Last Order</th>
                <th className="text-right text-white/30 text-xs font-semibold py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="border-b border-white/3">
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="py-3 px-4"><div className="h-4 bg-white/5 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.map(user => (
                <tr key={user.id} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-semibold text-white/90 text-xs">{user.name}</p>
                      <p className="text-white/40 text-[11px]">{user.email}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-white/50 text-xs">{user.phone}</td>
                  <td className="py-3 px-4 text-white/50 text-xs">{new Date(user.joinedAt).toLocaleDateString()}</td>
                  <td className="py-3 px-4">
                    <span className="text-xs font-bold text-white/80 bg-white/5 px-2 py-1 rounded-full">{user.totalOrders}</span>
                  </td>
                  <td className="py-3 px-4 text-green-400 font-bold text-xs">₹{user.totalSpent.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4 text-white/40 text-xs">
                    {user.lastOrderAt ? new Date(user.lastOrderAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => openUser(user)}
                      className="px-3 py-1.5 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 text-xs font-bold rounded-xl transition-colors">
                      View History
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="text-center py-12 text-white/20 text-sm">No users found.</div>
          )}
        </div>
      </div>

      {/* User Detail Drawer */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedUser(null)} />
          <div className="relative w-full max-w-lg bg-[#0d0d14] border-l border-white/10 h-full overflow-y-auto flex flex-col shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/5 sticky top-0 bg-[#0d0d14] z-10">
              <div>
                <h3 className="font-bold text-white text-lg">{selectedUser.name}</h3>
                <p className="text-white/40 text-xs">{selectedUser.email}</p>
              </div>
              <button onClick={() => setSelectedUser(null)} className="p-2 text-white/30 hover:text-white hover:bg-white/5 rounded-xl transition-colors"><X size={18} /></button>
            </div>

            <div className="p-6 space-y-6">
              {/* User Info */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Phone', value: selectedUser.phone },
                  { label: 'Joined', value: new Date(selectedUser.joinedAt).toLocaleDateString() },
                  { label: 'Total Orders', value: selectedUser.totalOrders },
                  { label: 'Total Spent', value: `₹${selectedUser.totalSpent.toLocaleString('en-IN')}` },
                ].map((item, i) => (
                  <div key={i} className="bg-white/4 border border-white/8 rounded-xl p-4">
                    <p className="text-white/30 text-[10px] uppercase tracking-wider mb-1">{item.label}</p>
                    <p className="text-white font-bold text-sm">{item.value}</p>
                  </div>
                ))}
              </div>

              {/* Order History */}
              <div>
                <h4 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-3">Order History</h4>
                {detailLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : userDetail?.orders?.length === 0 ? (
                  <div className="text-center py-12 bg-white/3 rounded-2xl border border-white/5">
                    <Package size={32} className="mx-auto text-white/20 mb-3" />
                    <p className="text-white/30 text-sm">No orders yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userDetail?.orders?.map((order: any) => (
                      <div key={order.id} className="bg-white/4 border border-white/8 rounded-2xl overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-white/3 transition-colors"
                          onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}>
                          <div>
                            <p className="font-mono text-xs text-white/50">{order.id}</p>
                            <p className="text-white/30 text-[11px]">{new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full capitalize ${STATUS_COLORS[order.status] || 'bg-white/10 text-white/50'}`}>{order.status}</span>
                            <p className="font-bold text-white text-sm">₹{order.total.toLocaleString('en-IN')}</p>
                            {expandedOrder === order.id ? <ChevronUp size={14} className="text-white/30" /> : <ChevronDown size={14} className="text-white/30" />}
                          </div>
                        </div>
                        {expandedOrder === order.id && (
                          <div className="border-t border-white/5 px-4 py-3 space-y-2">
                            {order.items?.filter((i: any) => i.productId).map((item: any, idx: number) => (
                              <div key={idx} className="flex items-center gap-3 bg-white/3 rounded-xl px-3 py-2">
                                {item.productImage && <img src={item.productImage} alt={item.productName} className="w-8 h-8 rounded-lg object-cover bg-white/10" />}
                                <div className="flex-1 min-w-0">
                                  <p className="text-white/80 text-xs font-semibold truncate">{item.productName}</p>
                                  {item.variant && <p className="text-white/30 text-[10px]">{item.variant}</p>}
                                </div>
                                <span className="text-white/40 text-xs">x{item.quantity}</span>
                                <span className="text-white font-bold text-xs">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
