import React from 'react';
import { useApp } from '@/context/AppContext';
import { CheckCircle, Clock, Package, CreditCard, Banknote, Home, UtensilsCrossed, Tag } from 'lucide-react';
import collegeLogo from '@/assets/college-logo.png';

export default function OrderConfirmationScreen() {
  const { currentOrder, setCurrentScreen } = useApp();

  if (!currentOrder) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => setCurrentScreen('menu')} className="text-primary">Back to Menu</button>
      </div>
    );
  }

  const { id, tokenNumber, items, total, paymentMethod, paymentStatus, status, estimatedPickup } = currentOrder;

  return (
    <div className="min-h-screen bg-background flex flex-col page-transition">
      {/* Success Header */}
      <div className="gradient-header px-6 pt-10 pb-8 flex flex-col items-center text-center shadow-header">
        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
          <CheckCircle className="w-9 h-9 text-white" />
        </div>
        <h1 className="text-white font-bold text-xl mb-1">Order Placed! 🎉</h1>
        <p className="text-sky-300 text-sm mb-3">Your order has been received</p>
        <div className="mt-1 bg-white/15 rounded-xl px-6 py-3 flex flex-col items-center gap-1">
          <p className="text-white/70 text-xs">Order ID</p>
          <p className="text-white font-bold text-base tracking-wider">#{id}</p>
        </div>
      </div>

      <div className="flex-1 px-4 pt-4 pb-8 space-y-3 overflow-y-auto">
        {/* TOKEN NUMBER - Most Prominent */}
        <div className="bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl p-5 flex items-center gap-4 shadow-lg">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
            <Tag className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-white/80 text-xs font-semibold uppercase tracking-wider">Your Token Number</p>
            <p className="text-white font-black text-3xl tracking-widest">{tokenNumber}</p>
            <p className="text-white/80 text-xs mt-1">Show this token at the counter</p>
          </div>
        </div>

        {/* Pickup Time */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-amber-800">Pickup Time</p>
            <p className="text-2xl font-bold text-amber-700">{estimatedPickup}</p>
            <p className="text-xs text-amber-600 mt-0.5">
              👤 {currentOrder.user.fullName} · {currentOrder.user.role === 'student' ? '🎓 Student' : '👨‍🏫 Staff'} · {currentOrder.user.department} · {currentOrder.user.year}
            </p>
          </div>
        </div>

        {/* Payment Status */}
        <div className={`rounded-2xl p-4 flex items-center gap-3 ${paymentStatus === 'paid' ? 'bg-emerald-50 border border-emerald-200' : 'bg-blue-50 border border-blue-200'}`}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${paymentStatus === 'paid' ? 'bg-emerald-100' : 'bg-blue-100'}`}>
            {paymentStatus === 'paid' ? <CreditCard className="w-5 h-5 text-emerald-600" /> : <Banknote className="w-5 h-5 text-blue-600" />}
          </div>
          <div>
            <p className={`text-sm font-semibold ${paymentStatus === 'paid' ? 'text-emerald-800' : 'text-blue-800'}`}>
              Payment: {paymentStatus === 'paid' ? '✅ Paid via UPI' : '💵 Cash on Delivery'}
            </p>
            <p className={`text-base font-bold ${paymentStatus === 'paid' ? 'text-emerald-700' : 'text-blue-700'}`}>₹{total}</p>
          </div>
        </div>

        {/* Order Status */}
        <div className="bg-card rounded-2xl shadow-card p-4">
          <h3 className="font-bold text-foreground mb-3 flex items-center gap-2">
            <Package className="w-4 h-4 text-primary" />
            Order Status
          </h3>
          <div className="flex items-center gap-1">
            {['pending', 'accepted', 'preparing', 'ready', 'delivered'].map((s, i) => {
              const statuses = ['pending', 'accepted', 'preparing', 'ready', 'delivered'];
              const currentIdx = statuses.indexOf(status);
              const stepIdx = statuses.indexOf(s);
              const isActive = stepIdx <= currentIdx;
              const emojis = ['⏳', '✅', '👨‍🍳', '🔔', '🎉'];
              return (
                <div key={s} className="flex items-center gap-1 flex-1">
                  <div className="flex flex-col items-center gap-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all ${isActive ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                      {emojis[i]}
                    </div>
                    <span className="text-[9px] text-muted-foreground capitalize">{s}</span>
                  </div>
                  {i < 4 && <div className={`flex-1 h-0.5 mb-4 ${stepIdx < currentIdx ? 'bg-primary' : 'bg-muted'}`} />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-card rounded-2xl shadow-card p-4">
          <h3 className="font-bold text-foreground mb-3 flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4 text-primary" />
            Ordered Items
          </h3>
          <div className="space-y-2">
            {items.map(({ item, quantity }) => (
              <div key={item.id} className="flex items-center gap-3">
                <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">{item.name}</p>
                  <p className="text-xs text-muted-foreground">× {quantity}</p>
                </div>
                <span className="font-bold text-sm text-primary">₹{item.price * quantity}</span>
              </div>
            ))}
            <div className="h-px bg-border" />
            <div className="flex justify-between font-bold">
              <span className="text-foreground">Total</span>
              <span className="text-primary">₹{total}</span>
            </div>
          </div>
        </div>

        {/* SMS note */}
        <div className="bg-muted rounded-xl p-3 text-center">
          <p className="text-xs text-muted-foreground">📱 Show token <strong className="text-foreground">{tokenNumber}</strong> at the canteen counter to collect your order</p>
        </div>
      </div>

      {/* Bottom Buttons */}
      <div className="px-4 pb-6 space-y-2">
        <button
          onClick={() => setCurrentScreen('order-tracking')}
          className="w-full py-3.5 gradient-primary text-white rounded-2xl font-bold shadow-button active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          📋 Track My Orders
        </button>
        <button
          onClick={() => setCurrentScreen('menu')}
          className="w-full py-3 border-2 border-primary text-primary rounded-2xl font-bold active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <Home className="w-4 h-4" />
          Order More
        </button>
      </div>
    </div>
  );
}
