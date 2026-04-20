import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '@/context/AppContext';
import { OrderStatus } from '@/types';
import { ArrowLeft, Clock, CheckCircle, ChefHat, Bell, Package, RefreshCw } from 'lucide-react';

const statusSteps = [
  { key: 'pending', label: 'Order Placed', emoji: '⏳', icon: Package },
  { key: 'accepted', label: 'Accepted', emoji: '✅', icon: CheckCircle },
  { key: 'preparing', label: 'Preparing', emoji: '👨‍🍳', icon: ChefHat },
  { key: 'ready', label: 'Ready', emoji: '🔔', icon: Bell },
  { key: 'delivered', label: 'Picked Up', emoji: '🎉', icon: CheckCircle },
] as const;

const validStatuses: OrderStatus[] = ['pending', 'accepted', 'preparing', 'ready', 'delivered'];

export default function OrderTrackingScreen() {
  const { orders, setCurrentScreen, user, updateOrderStatus, fetchOrderStatusFromSheet } = useApp();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const myOrders = orders.filter(o => o.user.id === user?.id);

  // Poll Google Sheet for live status updates every 10 seconds
  const pollStatuses = useCallback(async () => {
    setIsRefreshing(true);
    const activeOrders = myOrders.filter(o => o.status !== 'delivered');
    for (const order of activeOrders) {
      const sheetStatus = await fetchOrderStatusFromSheet(order.id);
      if (sheetStatus && validStatuses.includes(sheetStatus as OrderStatus) && sheetStatus !== order.status) {
        updateOrderStatus(order.id, sheetStatus as OrderStatus);
      }
    }
    setIsRefreshing(false);
  }, [myOrders, fetchOrderStatusFromSheet, updateOrderStatus]);

  useEffect(() => {
    pollStatuses();
    const interval = setInterval(pollStatuses, 10000);
    return () => clearInterval(interval);
  }, []);  // Only run on mount to avoid re-creating interval

  return (
    <div className="min-h-screen bg-background flex flex-col page-transition">
      <div className="gradient-header px-4 pt-4 pb-4 shadow-header">
        <div className="flex items-center gap-3">
          <button onClick={() => setCurrentScreen('menu')} className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div className="flex-1">
            <h1 className="text-white font-bold text-lg">My Orders</h1>
            <p className="text-sky-300 text-xs">Live tracking from canteen</p>
          </div>
          <button
            onClick={pollStatuses}
            className={`w-9 h-9 rounded-full bg-white/15 flex items-center justify-center ${isRefreshing ? 'animate-spin' : ''}`}
          >
            <RefreshCw className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-8 space-y-4">
        {myOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="text-5xl mb-3">📋</span>
            <p className="text-muted-foreground">No orders yet</p>
            <button onClick={() => setCurrentScreen('menu')} className="mt-4 px-6 py-3 gradient-primary text-white rounded-xl font-bold shadow-button">
              Browse Menu
            </button>
          </div>
        ) : (
          myOrders.map(order => {
            const currentIdx = statusSteps.findIndex(s => s.key === order.status);
            return (
              <div key={order.id} className="bg-card rounded-2xl shadow-card overflow-hidden">
                <div className="gradient-primary px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-white font-bold text-sm">#{order.id}</p>
                    <p className="text-sky-300 text-xs">Token: {order.tokenNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">₹{order.total}</p>
                    <p className="text-sky-300 text-xs">{order.paymentStatus === 'paid' ? '💳 UPI' : '💵 Cash'}</p>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-center gap-1 mb-3">
                    {statusSteps.map((step, i) => {
                      const isActive = i <= currentIdx;
                      const isCurrent = i === currentIdx;
                      return (
                        <div key={step.key} className="flex items-center gap-1 flex-1">
                          <div className="flex flex-col items-center gap-1">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all ${
                              isCurrent ? 'bg-primary text-white ring-2 ring-primary/30 ring-offset-1' : isActive ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                            }`}>
                              {step.emoji}
                            </div>
                            <span className={`text-[9px] capitalize ${isCurrent ? 'text-primary font-bold' : 'text-muted-foreground'}`}>{step.label}</span>
                          </div>
                          {i < statusSteps.length - 1 && (
                            <div className={`flex-1 h-0.5 mb-4 ${i < currentIdx ? 'bg-primary' : 'bg-muted'}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className={`rounded-xl p-3 text-center text-sm font-medium ${
                    order.status === 'ready' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                    order.status === 'delivered' ? 'bg-muted text-muted-foreground' :
                    'bg-primary/5 text-primary border border-primary/20'
                  }`}>
                    {order.status === 'pending' && '⏳ Your order has been placed. Waiting for confirmation...'}
                    {order.status === 'accepted' && '✅ Order accepted! The kitchen will start preparing soon.'}
                    {order.status === 'preparing' && '👨‍🍳 Your food is being prepared...'}
                    {order.status === 'ready' && '🔔 Your order is READY! Please collect from the counter.'}
                    {order.status === 'delivered' && '🎉 Order completed. Thank you!'}
                  </div>

                  <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>Pickup: <strong className="text-foreground">{order.estimatedPickup}</strong></span>
                  </div>

                  <div className="mt-3 text-xs text-muted-foreground">
                    {order.items.map(i => `${i.item.name} ×${i.quantity}`).join(', ')}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
