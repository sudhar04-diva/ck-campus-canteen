import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User, CartItem, MenuItem, Order, PaymentMethod } from '@/types';
import { defaultMenuItems } from '@/data/menuData';

type Screen = 'login' | 'menu' | 'cart' | 'confirmation' | 'order-tracking' | 'owner-login' | 'owner-dashboard' | 'qr-scan';

interface AppContextType {
  currentScreen: Screen;
  setCurrentScreen: (screen: Screen) => void;
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, qty: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  orders: Order[];
  currentOrder: Order | null;
  placeOrder: (paymentMethod: PaymentMethod, preferredPickupTime?: string) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  markAsPaid: (orderId: string) => void;
  menuItems: MenuItem[];
  setMenuItems: (items: MenuItem[]) => void;
  blockedUsers: string[];
  toggleBlockUser: (userId: string) => void;
  isDarkMode: boolean;
  fetchOrderStatusFromSheet: (orderId: string) => Promise<string | null>;
}

const AppContext = createContext<AppContextType | null>(null);

// --- Token generator ---
function generateToken(): string {
  const today = new Date().toDateString();
  const stored = localStorage.getItem('tokenData');
  let data: { date: string; count: number } = stored
    ? JSON.parse(stored)
    : { date: today, count: 0 };

  if (data.date !== today) {
    data = { date: today, count: 0 };
  }
  data.count += 1;
  localStorage.setItem('tokenData', JSON.stringify(data));
  return `CKCET-${String(data.count).padStart(3, '0')}`;
}

const GOOGLE_SHEET_URL =
  'https://script.google.com/macros/s/AKfycbz9tVyDPqLhOqbkLFEF6VhnZrr0NfoLEvCvT2pGvub3-xdcrSU51rv0TTtaeVF032jI/exec';

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentScreen, setCurrentScreen] = useState<Screen>(() => {
    const saved = localStorage.getItem('ckcet_user');
    return saved ? 'menu' : 'login';
  });
  const [user, setUserState] = useState<User | null>(() => {
    const saved = localStorage.getItem('ckcet_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('ckcet_orders');
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return parsed.map((o: Order) => ({ ...o, createdAt: new Date(o.createdAt) }));
    } catch { return []; }
  });
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [menuItems, setMenuItemsState] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('ckcet_menu');
    if (!saved) return defaultMenuItems;
    try {
      const parsed: MenuItem[] = JSON.parse(saved);
      // Always use fresh images from defaultMenuItems (images are bundled, not serializable)
      return parsed.map(savedItem => {
        const fresh = defaultMenuItems.find(d => d.id === savedItem.id);
        return fresh ? { ...savedItem, image: fresh.image } : savedItem;
      });
    } catch { return defaultMenuItems; }
  });
  const [blockedUsers, setBlockedUsers] = useState<string[]>(() => {
    const saved = localStorage.getItem('ckcet_blocked');
    return saved ? JSON.parse(saved) : [];
  });
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Auto dark mode after 6 PM
  useEffect(() => {
    const check = () => {
      const h = new Date().getHours();
      setIsDarkMode(h >= 18);
    };
    check();
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, []);

  // Apply dark mode class
  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  // Persist orders
  useEffect(() => {
    localStorage.setItem('ckcet_orders', JSON.stringify(orders));
  }, [orders]);

  // Persist menu items
  useEffect(() => {
    localStorage.setItem('ckcet_menu', JSON.stringify(menuItems));
  }, [menuItems]);

  // Persist blocked users
  useEffect(() => {
    localStorage.setItem('ckcet_blocked', JSON.stringify(blockedUsers));
  }, [blockedUsers]);

  const setUser = (u: User | null) => {
    setUserState(u);
    if (u) localStorage.setItem('ckcet_user', JSON.stringify(u));
    else localStorage.removeItem('ckcet_user');
  };

  const logout = () => {
    setUser(null);
    setCart([]);
    setCurrentOrder(null);
    setCurrentScreen('login');
  };

  const setMenuItems = (items: MenuItem[]) => setMenuItemsState(items);

  const toggleBlockUser = (userId: string) => {
    setBlockedUsers(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.item.id === item.id);
      if (existing) return prev.map(c => c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: string) => setCart(prev => prev.filter(c => c.item.id !== itemId));

  const updateQuantity = (itemId: string, qty: number) => {
    if (qty <= 0) { removeFromCart(itemId); return; }
    setCart(prev => prev.map(c => c.item.id === itemId ? { ...c, quantity: qty } : c));
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  const sendOrderToSheet = async (order: Order) => {
    try {
      const payload = {
        action: 'newOrder',
        orderId: order.id,
        tokenNumber: order.tokenNumber,
        fullName: order.user.fullName,
        email: order.user.email,
        year: order.user.year,
        department: order.user.department,
        role: order.user.role,
        items: order.items.map(c => `${c.item.name} x${c.quantity}`).join(', '),
        total: order.total,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        estimatedPickup: order.estimatedPickup,
        status: order.status,
        createdAt: order.createdAt.toLocaleString('en-IN'),
      };
      await fetch(GOOGLE_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.error('Failed to log order to Google Sheet:', err);
    }
  };

  const sendStatusUpdateToSheet = async (orderId: string, status: string) => {
    try {
      await fetch(GOOGLE_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'updateStatus', orderId, status }),
      });
    } catch (err) {
      console.error('Failed to update status on Google Sheet:', err);
    }
  };

  const fetchOrderStatusFromSheet = async (orderId: string): Promise<string | null> => {
    try {
      const res = await fetch(`${GOOGLE_SHEET_URL}?action=getStatus&orderId=${encodeURIComponent(orderId)}`);
      if (!res.ok) return null;
      const data = await res.json();
      return data.status || null;
    } catch {
      return null;
    }
  };

  const placeOrder = (paymentMethod: PaymentMethod, preferredPickupTime?: string) => {
    if (!user || cart.length === 0) return;
    const now = new Date();
    let timeStr: string;
    if (preferredPickupTime) {
      const [hours, minutes] = preferredPickupTime.split(':').map(Number);
      const pickupDate = new Date();
      pickupDate.setHours(hours, minutes, 0, 0);
      timeStr = pickupDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    } else {
      const pickupMinutes = 15 + Math.floor(Math.random() * 10);
      const pickupDate = new Date(now.getTime() + pickupMinutes * 60000);
      timeStr = pickupDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    }

    const token = generateToken();
    const order: Order = {
      id: `CC${Date.now().toString().slice(-6)}`,
      tokenNumber: token,
      user,
      items: [...cart],
      total: cartTotal,
      paymentMethod,
      paymentStatus: paymentMethod === 'upi' ? 'paid' : 'cod',
      status: 'pending',
      createdAt: now,
      estimatedPickup: timeStr,
    };

    setOrders(prev => [order, ...prev]);
    setCurrentOrder(order);
    clearCart();
    setCurrentScreen('confirmation');
    sendOrderToSheet(order);
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    if (currentOrder?.id === orderId) setCurrentOrder(prev => prev ? { ...prev, status } : null);
    sendStatusUpdateToSheet(orderId, status);
  };

  const markAsPaid = (orderId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, paymentStatus: 'paid' } : o));
  };

  return (
    <AppContext.Provider value={{
      currentScreen, setCurrentScreen,
      user, setUser, logout,
      cart, addToCart, removeFromCart, updateQuantity, clearCart,
      cartTotal, cartCount,
      orders, currentOrder, placeOrder, updateOrderStatus, markAsPaid,
      menuItems, setMenuItems,
      blockedUsers, toggleBlockUser,
      isDarkMode,
      fetchOrderStatusFromSheet,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
