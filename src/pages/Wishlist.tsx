import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Heart, Trash2, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Wishlist = () => {
  const { wishlist, removeFromWishlist, addToCart, discounts } = useStore();

  return (
    <div className="bg-stone-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-4xl font-serif font-black text-stone-900 tracking-tighter">My Wishlist</h1>
            <p className="text-stone-500 mt-1">{wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} saved</p>
          </div>
          <Link to="/shop" className="text-sm font-bold text-brand-purple hover:text-brand-pink transition-colors">Continue Shopping</Link>
        </div>

        {wishlist.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-stone-100 shadow-sm">
            <Heart size={64} className="mx-auto text-stone-200 mb-6" />
            <h2 className="text-2xl font-serif font-bold text-stone-900 mb-3">Your wishlist is empty</h2>
            <p className="text-stone-500 mb-8 max-w-sm mx-auto">Save your favourite products here and come back to them anytime.</p>
            <Link to="/shop" className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-brand-pink to-brand-purple text-white rounded-full font-bold hover:from-brand-purple hover:to-brand-blue transition-all shadow-lg">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence>
              {wishlist.map((item) => {
                const disc = discounts[item.id] ?? item.discount;
                const price = disc ? Math.round(item.price * (1 - disc / 100)) : item.price;
                return (
                  <motion.div key={item.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.3 }}
                    className="bg-white rounded-3xl overflow-hidden shadow-sm border border-stone-100 group">
                    <Link to={`/product/${item.id}`} className="relative block aspect-[4/5] overflow-hidden bg-stone-100">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-stone-300 font-serif text-5xl">{item.name.charAt(0)}</div>
                      )}
                      {disc ? <span className="absolute top-4 left-4 bg-gradient-to-r from-red-500 to-orange-400 text-white px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full">{disc}% OFF</span> : null}
                    </Link>
                    <div className="p-5">
                      <h3 className="font-bold text-stone-900 mb-1 truncate">
                        <Link to={`/product/${item.id}`} className="hover:text-brand-pink transition-colors">{item.name}</Link>
                      </h3>
                      <p className="text-sm text-stone-500 mb-4">{item.category}</p>
                      {disc ? (
                        <div className="flex items-center gap-2 mb-4">
                          <p className="font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400">₹{price.toLocaleString('en-IN')}</p>
                          <p className="text-sm text-stone-400 line-through">₹{item.price.toLocaleString('en-IN')}</p>
                        </div>
                      ) : (
                        <p className="font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-purple to-brand-pink mb-4">₹{item.price.toLocaleString('en-IN')}</p>
                      )}
                      <div className="flex gap-2">
                        <button onClick={() => { addToCart(item); removeFromWishlist(item.id); }}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-brand-pink to-brand-purple text-white rounded-full text-sm font-bold hover:from-brand-purple hover:to-brand-blue transition-all">
                          <ShoppingBag size={16} /> Add to Cart
                        </button>
                        <button onClick={() => removeFromWishlist(item.id)}
                          className="p-2.5 border border-stone-200 rounded-full text-stone-400 hover:text-red-500 hover:border-red-200 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};
