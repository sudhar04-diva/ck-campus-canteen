import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { FoodCategory } from '@/types';
import { categoryTimings, isCategoryAvailable, isOrderingOpen } from '@/data/menuData';
import FoodCard from '@/components/FoodCard';
import collegeLogo from '@/assets/college-logo.png';
import { ShoppingCart, Clock, LogOut, User2, ClipboardList } from 'lucide-react';

const categories: { id: FoodCategory; label: string; emoji: string }[] = [
  { id: 'all', label: 'All', emoji: '🍽️' },
  { id: 'breakfast', label: 'Morning', emoji: '🌅' },
  { id: 'lunch', label: 'Lunch', emoji: '🍛' },
  { id: 'dinner', label: 'Dinner', emoji: '🌙' },
  { id: 'snacks', label: 'Snacks', emoji: '🍟' },
  { id: 'drinks', label: 'Drinks', emoji: '🥤' },
];

export default function MenuScreen() {
  const { setCurrentScreen, cartCount, cartTotal, user, menuItems, logout, orders } = useApp();
  const [activeCategory, setActiveCategory] = useState<FoodCategory>('all');
  const orderingOpen = isOrderingOpen();

  const filteredItems = useMemo(() => {
    const enabled = menuItems.filter(i => i.isEnabled);
    if (activeCategory === 'all') return enabled;
    return enabled.filter(item => item.category === activeCategory);
  }, [activeCategory, menuItems]);

  const timing = activeCategory !== 'all' ? categoryTimings[activeCategory] : null;
  const isAvailable = activeCategory !== 'all' ? isCategoryAvailable(activeCategory) : true;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div className="gradient-header shadow-header sticky top-0 z-20">
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/20 p-0.5 overflow-hidden">
              <img src={collegeLogo} alt="Logo" className="w-full h-full object-contain rounded-full" />
            </div>
            <div>
              <h1 className="text-white font-bold text-base leading-tight">CKCET Canteen</h1>
              <p className="text-sky-300 text-xs">Hello, {user?.fullName?.split(' ')[0]} 👋</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {orders.filter(o => o.user.id === user?.id && o.status !== 'delivered').length > 0 && (
              <button
                onClick={() => setCurrentScreen('order-tracking')}
                className="relative w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
                title="Track Orders"
              >
                <ClipboardList className="w-5 h-5 text-white" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 rounded-full text-white text-xs font-bold flex items-center justify-center">
                  {orders.filter(o => o.user.id === user?.id && o.status !== 'delivered').length}
                </span>
              </button>
            )}
            <button
              onClick={() => setCurrentScreen('cart')}
              className="relative w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
            >
              <ShoppingCart className="w-5 h-5 text-white" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={logout}
              className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
              title="Logout"
            >
              <LogOut className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex overflow-x-auto scrollbar-hide px-3 pb-3 gap-2">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeCategory === cat.id ? 'bg-white text-primary shadow-md' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <span>{cat.emoji}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ordering closed banner */}
      {!orderingOpen && (
        <div className="mx-4 mt-3 px-4 py-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-sm font-medium text-red-700">
          <span className="text-lg">🚫</span>
          <div>
            <p className="font-bold">Ordering Closed</p>
            <p className="text-xs font-normal">Orders are accepted only until 10:00 PM</p>
          </div>
        </div>
      )}

      {/* Timing Banner */}
      {timing && (
        <div className={`mx-4 mt-3 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-medium ${
          isAvailable ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'
        }`}>
          <Clock className="w-4 h-4 flex-shrink-0" />
          <span>
            {activeCategory !== 'all' && activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}: {timing.label}
            {!isAvailable && ' — Currently Unavailable'}
          </span>
        </div>
      )}

      {/* User info chip */}
      <div className="mx-4 mt-3 flex items-center gap-2 px-3 py-2 bg-card rounded-xl shadow-sm border border-border">
        <User2 className="w-4 h-4 text-primary" />
        <span className="text-xs text-foreground font-medium">{user?.fullName}</span>
        <span className="text-xs text-muted-foreground">·</span>
        <span className="text-xs text-muted-foreground capitalize">{user?.role}</span>
        <span className="text-xs text-muted-foreground">·</span>
        <span className="text-xs text-muted-foreground">{user?.department}</span>
      </div>

      {/* Items Grid */}
      <div className="flex-1 px-4 pt-3 pb-24 space-y-3">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="text-5xl mb-3">🍽️</span>
            <p className="text-muted-foreground">No items in this category</p>
          </div>
        ) : (
          filteredItems.map(item => (
            <FoodCard
              key={item.id}
              item={item}
              categoryAvailable={isCategoryAvailable(item.category) && orderingOpen}
            />
          ))
        )}
      </div>

      {/* Floating Cart Button */}
      {cartCount > 0 && orderingOpen && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 z-30">
          <button
            onClick={() => setCurrentScreen('cart')}
            className="w-full gradient-primary text-white py-4 rounded-2xl font-bold text-base shadow-button flex items-center justify-between px-5 active:scale-95 transition-all"
          >
            <div className="bg-white/20 rounded-lg px-2.5 py-1 text-sm font-bold">{cartCount} items</div>
            <span>View Cart →</span>
            <span className="text-sky-200 text-sm">₹{cartTotal}</span>
          </button>
        </div>
      )}
    </div>
  );
}
