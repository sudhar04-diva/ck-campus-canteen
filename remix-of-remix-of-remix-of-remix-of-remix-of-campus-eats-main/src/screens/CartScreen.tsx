import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { PaymentMethod } from '@/types';
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, CreditCard, Banknote, ChevronRight, Clock, QrCode } from 'lucide-react';
import { pickupTimeSlots, formatPickupSlot, isOrderingOpen, getAvailablePickupSlots } from '@/data/menuData';

const UPI_QR_IMAGE_URL = 'https://script.google.com/macros/s/AKfycbz9tVyDPqLhOqbkLFEF6VhnZrr0NfoLEvCvT2pGvub3-xdcrSU51rv0TTtaeVF032jI/exec';

export default function CartScreen() {
  const { cart, removeFromCart, updateQuantity, cartTotal, placeOrder, setCurrentScreen } = useApp();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [pickupTime, setPickupTime] = useState('');
  const [pickupError, setPickupError] = useState('');
  const [showUpiQr, setShowUpiQr] = useState(false);
  const [qrImageError, setQrImageError] = useState(false);
  const orderingOpen = isOrderingOpen();
  const cartCategories = [...new Set(cart.map(c => c.item.category))];
  const availableSlots = getAvailablePickupSlots(cartCategories);

  const UPI_ID = 'campuscanteen@oksbi';

  const handleConfirmOrder = () => {
    if (cart.length === 0) return;
    if (!pickupTime) { setPickupError('Please select your pickup time'); return; }
    if (!orderingOpen) { setPickupError('Sorry, ordering has closed for today (after 10:00 PM)'); return; }
    setPickupError('');
    if (paymentMethod === 'upi') {
      setShowUpiQr(true);
    } else {
      placeOrder('cod', pickupTime);
    }
  };

  const handleUpiDone = () => {
    setShowUpiQr(false);
    placeOrder('upi', pickupTime);
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6 page-transition">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-xl font-bold text-foreground mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground text-sm text-center mb-6">Add some delicious items from the menu</p>
        <button onClick={() => setCurrentScreen('menu')} className="px-6 py-3 gradient-primary text-white rounded-xl font-bold shadow-button">
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col page-transition">
      {/* Header */}
      <div className="gradient-header px-4 pt-4 pb-4 shadow-header">
        <div className="flex items-center gap-3">
          <button onClick={() => setCurrentScreen('menu')} className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h1 className="text-white font-bold text-lg">Your Cart</h1>
            <p className="text-sky-300 text-xs">{cart.length} item{cart.length > 1 ? 's' : ''}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-52">
        {/* Cart Items */}
        <div className="px-4 pt-4 space-y-3">
          {cart.map(({ item, quantity }) => (
            <div key={item.id} className="bg-card rounded-2xl shadow-card p-3 flex items-center gap-3">
              <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-sm text-foreground truncate">{item.name}</h3>
                <p className="text-primary font-bold text-base mt-0.5">₹{item.price * quantity}</p>
                <p className="text-muted-foreground text-xs">₹{item.price} each</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <button onClick={() => removeFromCart(item.id)} className="w-7 h-7 rounded-full bg-red-50 flex items-center justify-center">
                  <Trash2 className="w-3.5 h-3.5 text-red-500" />
                </button>
                <div className="flex items-center gap-2 bg-primary rounded-xl overflow-hidden">
                  <button onClick={() => updateQuantity(item.id, quantity - 1)} className="w-7 h-7 flex items-center justify-center text-white hover:bg-white/20">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-white font-bold text-sm min-w-[16px] text-center">{quantity}</span>
                  <button onClick={() => updateQuantity(item.id, quantity + 1)} className="w-7 h-7 flex items-center justify-center text-white hover:bg-white/20">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bill Summary */}
        <div className="mx-4 mt-4 bg-card rounded-2xl shadow-card p-4">
          <h3 className="font-bold text-foreground mb-3 flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-primary" />
            Bill Summary
          </h3>
          <div className="space-y-2">
            {cart.map(({ item, quantity }) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{item.name} × {quantity}</span>
                <span className="font-medium text-foreground">₹{item.price * quantity}</span>
              </div>
            ))}
            <div className="h-px bg-border my-2" />
            <div className="flex justify-between font-bold text-base">
              <span className="text-foreground">Total</span>
              <span className="text-primary">₹{cartTotal}</span>
            </div>
          </div>
        </div>

        {/* Pickup Time Dropdown */}
        <div className="mx-4 mt-4 bg-card rounded-2xl shadow-card p-4">
          <h3 className="font-bold text-foreground mb-1 flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            Select Pickup Time
          </h3>
          <p className="text-xs text-muted-foreground mb-3">Choose your preferred pickup time (8:30 AM – 9:30 PM)</p>
          <div className="relative">
            <select
              value={pickupTime}
              onChange={e => { setPickupTime(e.target.value); setPickupError(''); }}
              className={`w-full px-4 py-3 rounded-xl border-2 text-foreground bg-background text-sm font-medium outline-none transition-all appearance-none ${
                pickupError ? 'border-red-400' : pickupTime ? 'border-primary' : 'border-border focus:border-primary'
              }`}
            >
              <option value="">-- Select Pickup Time --</option>
              {availableSlots.length > 0 ? availableSlots.map(slot => (
                <option key={slot} value={slot}>{formatPickupSlot(slot)}</option>
              )) : (
                <option disabled>No slots available right now</option>
              )}
            </select>
          </div>
          {pickupError && <p className="text-red-500 text-xs mt-1.5 font-medium">{pickupError}</p>}
          {pickupTime && !pickupError && (
            <p className="text-emerald-600 text-xs mt-1.5 font-medium flex items-center gap-1">
              ✅ Pickup set for {formatPickupSlot(pickupTime)}
            </p>
          )}
        </div>

        {/* Payment Method */}
        <div className="mx-4 mt-4 bg-card rounded-2xl shadow-card p-4">
          <h3 className="font-bold text-foreground mb-3">Payment Method</h3>
          <div className="space-y-2">
            <label className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === 'upi' ? 'border-primary bg-primary/5' : 'border-border'}`}>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'upi' ? 'border-primary' : 'border-muted-foreground'}`}>
                {paymentMethod === 'upi' && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
              </div>
              <input type="radio" name="payment" value="upi" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} className="sr-only" />
              <QrCode className="w-5 h-5 text-primary" />
              <div>
                <p className="font-semibold text-sm text-foreground">UPI Payment</p>
                <p className="text-xs text-muted-foreground">Scan QR or pay via Google Pay / PhonePe</p>
              </div>
            </label>

            <label className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : 'border-border'}`}>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'cod' ? 'border-primary' : 'border-muted-foreground'}`}>
                {paymentMethod === 'cod' && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
              </div>
              <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="sr-only" />
              <Banknote className="w-5 h-5 text-emerald-600" />
              <div>
                <p className="font-semibold text-sm text-foreground">Cash on Delivery</p>
                <p className="text-xs text-muted-foreground">Pay at the counter when picking up</p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-card border-t border-border px-4 py-4 z-30">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-muted-foreground">Total Amount</span>
          <span className="text-xl font-bold text-primary">₹{cartTotal}</span>
        </div>
        <button
          onClick={handleConfirmOrder}
          className="w-full py-4 gradient-primary text-white rounded-2xl font-bold text-base shadow-button active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          {paymentMethod === 'upi' ? '📱 Pay with UPI' : '✅ Confirm Order'}
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* UPI QR Modal */}
      {showUpiQr && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center px-6">
          <div className="bg-card rounded-3xl p-6 w-full max-w-sm shadow-2xl">
            <h2 className="text-lg font-bold text-foreground text-center mb-1">Scan & Pay</h2>
            <p className="text-sm text-muted-foreground text-center mb-4">Pay ₹{cartTotal} via UPI</p>
            <div className="bg-muted rounded-2xl p-4 flex flex-col items-center gap-3 mb-4">
              {/* CRT / UPI QR Image */}
              <div className="w-48 h-48 bg-white rounded-xl flex items-center justify-center border-2 border-border overflow-hidden">
                {!qrImageError ? (
                  <img
                    src={UPI_QR_IMAGE_URL}
                    alt="UPI QR Code"
                    className="w-full h-full object-contain"
                    onError={() => setQrImageError(true)}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 p-4 text-center">
                    <QrCode className="w-16 h-16 text-foreground opacity-30" />
                    <p className="text-xs text-muted-foreground">Scan via UPI App</p>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">UPI ID: <strong className="text-foreground">{UPI_ID}</strong></p>
              <a
                href={`upi://pay?pa=${UPI_ID}&pn=CKCETCanteen&am=${cartTotal}&cu=INR&tn=CKCET+Canteen+Order`}
                className="w-full py-2.5 gradient-primary text-white rounded-xl font-bold text-sm text-center block"
              >
                Open UPI App
              </a>
            </div>
            <button onClick={handleUpiDone} className="w-full py-3 bg-emerald-500 text-white rounded-xl font-bold text-sm active:scale-95 transition-all">
              ✅ I have Paid – Confirm Order
            </button>
            <button onClick={() => setShowUpiQr(false)} className="w-full py-2 mt-2 text-sm text-muted-foreground">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
