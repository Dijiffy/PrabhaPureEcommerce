import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Star, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export const Category = () => {
  const { categoryName } = useParams<{ categoryName: string }>();
  const { products, addToCart, discounts } = useStore();

  const displayName = categoryName
    ? categoryName.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    : '';

  const filtered = products.filter(p =>
    p.category.toLowerCase() === displayName.toLowerCase()
  );

  return (
    <div className="bg-white min-h-screen">
      <div className="bg-gradient-to-r from-brand-yellow/15 via-brand-pink/10 to-brand-purple/15 py-24 md:py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-serif font-black text-stone-900 mb-6 tracking-tighter">{displayName}</h1>
          <p className="text-stone-600 max-w-2xl mx-auto text-xl font-medium">{filtered.length} products</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <h3 className="text-xl font-medium text-stone-900 mb-2">No products in this category</h3>
            <Link to="/shop" className="mt-6 inline-block px-6 py-2 bg-stone-900 text-white rounded-full text-sm font-medium hover:bg-stone-800 transition-colors">Browse All Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12">
            {filtered.map((product, index) => {
              const disc = discounts[product.id] ?? product.discount;
              const price = disc ? Math.round(product.price * (1 - disc / 100)) : product.price;
              return (
                <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.05 }} className="group flex flex-col">
                  <Link to={`/product/${product.id}`} className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-stone-100 mb-6 shadow-sm hover:shadow-xl transition-all duration-500">
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-110" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-stone-100 text-stone-300 font-serif text-5xl opacity-50">{product.name.charAt(0)}</div>
                    )}
                    <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
                      {disc ? <span className="bg-gradient-to-r from-red-500 to-orange-400 text-white px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg">{disc}% OFF</span> : null}
                      {product.isNew && <span className="bg-gradient-to-r from-brand-pink to-brand-purple text-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-full">New</span>}
                      {product.isBestseller && !product.isNew && <span className="bg-[#ffbe0b]/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-stone-900 rounded-full">Bestseller</span>}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                      <button onClick={(e) => { e.preventDefault(); addToCart(product); }}
                        className="w-full bg-white/90 backdrop-blur-xl text-brand-purple font-bold py-3.5 rounded-full shadow-lg hover:bg-gradient-to-r hover:from-brand-pink hover:to-brand-purple hover:text-white transition-all duration-300">
                        Quick Add - ₹{price.toLocaleString('en-IN')}
                      </button>
                    </div>
                  </Link>
                  <div className="flex flex-col flex-1 px-2">
                    <div className="flex items-center space-x-1 mb-2">
                      <Star size={14} className="fill-brand-yellow text-brand-yellow" />
                      <span className="text-sm font-bold text-stone-900">{product.rating}</span>
                      <span className="text-sm text-stone-400">({product.reviews})</span>
                    </div>
                    <h3 className="text-lg font-bold text-stone-900 mb-1 tracking-tight">
                      <Link to={`/product/${product.id}`} className="hover:text-brand-pink transition-colors">{product.name}</Link>
                    </h3>
                    <p className="text-sm text-stone-500 mb-3 line-clamp-1">{product.description}</p>
                    {disc ? (
                      <div className="flex items-center gap-2 mt-auto">
                        <p className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400">₹{price.toLocaleString('en-IN')}</p>
                        <p className="text-sm text-stone-400 line-through">₹{product.price.toLocaleString('en-IN')}</p>
                      </div>
                    ) : (
                      <p className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-purple to-brand-pink mt-auto">₹{product.price.toLocaleString('en-IN')}</p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
