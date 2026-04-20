import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '@/context/AppContext';
import { Order, MenuItem } from '@/types';
import {
  ArrowLeft, TrendingUp, Clock, ChefHat, CheckCircle, Package,
  User2, CreditCard, Banknote, IndianRupee, RefreshCw, Download,
  Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Tag, Users
} from 'lucide-react';
import collegeLogo from '@/assets/college-logo.png';
import { jsPDF } from 'jspdf';
import { defaultMenuItems } from '@/data/menuData';

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 border-amber-200',
  accepted: 'bg-blue-100 text-blue-700 border-blue-200',
  preparing: 'bg-purple-100 text-purple-700 border-purple-200',
  ready: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  delivered: 'bg-gray-100 text-gray-600 border-gray-200',
};

const statusEmoji: Record<string, string> = {
  pending: '⏳', accepted: '✅', preparing: '👨‍🍳', ready: '🔔', delivered: '🎉',
};

const nextStatus: Record<string, Order['status'] | null> = {
  pending: 'accepted', accepted: 'preparing', preparing: 'ready', ready: 'delivered', delivered: null,
};

const nextStatusLabel: Record<string, string> = {
  pending: 'Accept', accepted: 'Start Preparing', preparing: 'Mark Ready', ready: 'Mark Delivered', delivered: 'Done',
};

type OwnerTab = 'orders' | 'menu' | 'analytics';

export default function OwnerDashboardScreen() {
  const { orders, updateOrderStatus, markAsPaid, setCurrentScreen, menuItems, setMenuItems } = useApp();
  const [activeTab, setActiveTab] = useState<'all' | Order['status']>('all');
  const [ownerTab, setOwnerTab] = useState<OwnerTab>('orders');
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const today = new Date();
  const todayOrders = orders.filter(o => {
    const d = new Date(o.createdAt);
    return d.getDate() === today.getDate() && d.getMonth() === today.getMonth();
  });

  const stats = {
    total: todayOrders.length,
    pending: todayOrders.filter(o => o.status === 'pending').length,
    preparing: todayOrders.filter(o => o.status === 'preparing' || o.status === 'accepted').length,
    ready: todayOrders.filter(o => o.status === 'ready').length,
    delivered: todayOrders.filter(o => o.status === 'delivered').length,
    revenue: todayOrders.reduce((s, o) => s + o.total, 0),
    uniqueStudents: new Set(todayOrders.map(o => o.user.fullName)).size,
  };

  const filteredOrders = activeTab === 'all' ? orders : orders.filter(o => o.status === activeTab);

  const tabs = [
    { id: 'all', label: 'All', count: orders.length },
    { id: 'pending', label: 'Pending', count: stats.pending },
    { id: 'preparing', label: 'In Progress', count: stats.preparing },
    { id: 'ready', label: 'Ready', count: stats.ready },
    { id: 'delivered', label: 'Done', count: stats.delivered },
  ] as const;

  // Auto refresh every 10 seconds
  const refresh = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => {
      setLastRefresh(new Date());
      setIsRefreshing(false);
    }, 800);
  }, []);

  useEffect(() => {
    const interval = setInterval(refresh, 10000);
    return () => clearInterval(interval);
  }, [refresh]);

  // Download PDF Report
  const downloadPDF = () => {
    const doc = new jsPDF();
    const dateStr = today.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('CKCET Canteen - Daily Order Report', 14, 20);

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Date: ${dateStr}`, 14, 30);
    doc.text(`Total Orders: ${todayOrders.length}`, 14, 37);
    doc.text(`Total Revenue: Rs.${stats.revenue}`, 14, 44);
    doc.text(`Unique Students/Staff: ${stats.uniqueStudents}`, 14, 51);

    doc.setLineWidth(0.3);
    doc.line(14, 55, 196, 55);

    let y = 63;
    todayOrders.forEach((order, idx) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`${idx + 1}. Token: ${order.tokenNumber}  |  Order: #${order.id}`, 14, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Name: ${order.user.fullName}  |  ${order.user.department} - ${order.user.year}  |  ${order.user.role}`, 14, y);
      y += 5;
      doc.text(`Items: ${order.items.map(i => `${i.item.name} x${i.quantity}`).join(', ')}`, 14, y);
      y += 5;
      doc.text(`Total: Rs.${order.total}  |  Payment: ${order.paymentStatus === 'paid' ? 'UPI Paid' : 'Cash'}  |  Pickup: ${order.estimatedPickup}  |  Status: ${order.status}`, 14, y);
      y += 5;
      doc.setLineWidth(0.1);
      doc.line(14, y, 196, y);
      y += 6;
    });

    doc.save(`CKCET-Canteen-Report-${today.toISOString().slice(0, 10)}.pdf`);
  };

  const toggleItemEnabled = (id: string) => {
    setMenuItems(menuItems.map(item => item.id === id ? { ...item, isEnabled: !item.isEnabled } : item));
  };

  const deleteMenuItem = (id: string) => {
    setMenuItems(menuItems.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-background flex flex-col page-transition">
      {/* Header */}
      <div className="gradient-header px-4 pt-4 pb-4 shadow-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button onClick={() => setCurrentScreen('owner-login')} className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <div className="w-8 h-8 rounded-full overflow-hidden bg-white/20 p-0.5">
              <img src={collegeLogo} alt="Logo" className="w-full h-full object-contain rounded-full" />
            </div>
            <div>
              <h1 className="text-white font-bold text-base">Owner Dashboard</h1>
              <p className="text-sky-300 text-xs">CKCET Canteen</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={refresh}
              className={`w-9 h-9 rounded-full bg-white/15 flex items-center justify-center ${isRefreshing ? 'animate-spin' : ''}`}
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4 text-white" />
            </button>
            <button
              onClick={downloadPDF}
              className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"
              title="Download PDF"
            >
              <Download className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {/* Owner Navigation Tabs */}
        <div className="flex gap-2 mt-3">
          {([['orders', '📋 Orders'], ['menu', '🍽️ Menu'], ['analytics', '📊 Analytics']] as const).map(([tab, label]) => (
            <button
              key={tab}
              onClick={() => setOwnerTab(tab)}
              className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition-all ${ownerTab === tab ? 'bg-white text-primary' : 'bg-white/15 text-white'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-4">
        {ownerTab === 'orders' && (
          <>
            {/* Stats Grid */}
            <div className="px-4 pt-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Today's Overview</h2>
                <p className="text-xs text-muted-foreground">Refreshed {lastRefresh.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="bg-card rounded-2xl shadow-card p-4 col-span-2 flex items-center gap-3">
                  <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center flex-shrink-0">
                    <IndianRupee className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Today's Revenue</p>
                    <p className="text-2xl font-bold text-primary">₹{stats.revenue}</p>
                  </div>
                </div>
                {[
                  { label: 'Total Orders', value: stats.total, icon: Package, color: 'text-primary bg-primary/10' },
                  { label: 'Students Today', value: stats.uniqueStudents, icon: Users, color: 'text-blue-600 bg-blue-50' },
                  { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-amber-600 bg-amber-50' },
                  { label: 'Completed', value: stats.delivered, icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50' },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="bg-card rounded-2xl shadow-card p-3 flex items-center gap-2.5">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-xl font-bold text-foreground">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Download PDF */}
            <div className="px-4 mb-3">
              <button
                onClick={downloadPDF}
                className="w-full py-3 rounded-xl border-2 border-primary text-primary font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary hover:text-white transition-all"
              >
                <Download className="w-4 h-4" />
                Download Today's Orders PDF
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex overflow-x-auto scrollbar-hide px-4 gap-2 mb-3">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    activeTab === tab.id
                      ? 'gradient-primary text-white border-transparent shadow-sm'
                      : 'bg-card text-muted-foreground border-border'
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className={`text-xs rounded-full px-1.5 py-0.5 font-bold ${activeTab === tab.id ? 'bg-white/25 text-white' : 'bg-muted text-muted-foreground'}`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Orders List */}
            <div className="px-4 space-y-3">
              {filteredOrders.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-center">
                  <span className="text-4xl mb-3">📋</span>
                  <p className="text-muted-foreground">No orders in this category</p>
                </div>
              ) : (
                filteredOrders.map(order => (
                  <OrderCard key={order.id} order={order} onUpdateStatus={updateOrderStatus} onMarkPaid={markAsPaid} />
                ))
              )}
            </div>
          </>
        )}

        {ownerTab === 'menu' && (
          <div className="px-4 pt-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Menu Management</h2>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-1.5 px-3 py-1.5 gradient-primary text-white rounded-xl text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Item
              </button>
            </div>

            {showAddForm && <AddMenuItemForm onAdd={(item) => { setMenuItems([...menuItems, item]); setShowAddForm(false); }} />}

            <div className="space-y-2">
              {menuItems.map(item => (
                <div key={item.id} className="bg-card rounded-2xl shadow-card p-3 flex items-center gap-3">
                  <img src={item.image} alt={item.name} className={`w-12 h-12 rounded-xl object-cover flex-shrink-0 ${!item.isEnabled ? 'grayscale opacity-50' : ''}`} />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-foreground truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{item.category} · ₹{item.price}</p>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${item.isEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                      {item.isEnabled ? '● Active' : '● Disabled'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleItemEnabled(item.id)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${item.isEnabled ? 'bg-emerald-50' : 'bg-muted'}`}
                    >
                      {item.isEnabled ? <ToggleRight className="w-4 h-4 text-emerald-600" /> : <ToggleLeft className="w-4 h-4 text-muted-foreground" />}
                    </button>
                    <button
                      onClick={() => deleteMenuItem(item.id)}
                      className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <button
                onClick={() => setMenuItems(defaultMenuItems)}
                className="w-full py-2.5 rounded-xl border border-border text-muted-foreground text-sm font-medium"
              >
                Reset to Default Menu
              </button>
            </div>
          </div>
        )}

        {ownerTab === 'analytics' && (
          <div className="px-4 pt-4 space-y-4">
            <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Analytics</h2>

            {/* Revenue breakdown */}
            <div className="bg-card rounded-2xl shadow-card p-4">
              <h3 className="font-bold text-foreground mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Today's Summary
              </h3>
              <div className="space-y-2">
                {[
                  { label: 'Total Orders', value: stats.total.toString(), color: 'text-primary' },
                  { label: 'UPI Paid', value: todayOrders.filter(o => o.paymentStatus === 'paid').length.toString(), color: 'text-emerald-600' },
                  { label: 'Cash Orders', value: todayOrders.filter(o => o.paymentStatus === 'cod').length.toString(), color: 'text-amber-600' },
                  { label: 'Total Revenue', value: `₹${stats.revenue}`, color: 'text-primary' },
                  { label: 'Avg Order Value', value: stats.total > 0 ? `₹${Math.round(stats.revenue / stats.total)}` : '₹0', color: 'text-foreground' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
                    <span className="text-sm text-muted-foreground">{label}</span>
                    <span className={`font-bold text-sm ${color}`}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Department breakdown */}
            <div className="bg-card rounded-2xl shadow-card p-4">
              <h3 className="font-bold text-foreground mb-3">Orders by Department</h3>
              {['CSE', 'IT', 'ECE', 'EEE', 'Mech', 'Civil', 'AIDS', 'AIML'].map(dept => {
                const count = todayOrders.filter(o => o.user.department === dept).length;
                if (count === 0) return null;
                return (
                  <div key={dept} className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-bold text-foreground w-12">{dept}</span>
                    <div className="flex-1 bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${Math.min((count / Math.max(stats.total, 1)) * 100, 100)}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-6 text-right">{count}</span>
                  </div>
                );
              })}
              {stats.total === 0 && <p className="text-sm text-muted-foreground text-center py-4">No orders today yet</p>}
            </div>

            {/* All time tokens */}
            <div className="bg-card rounded-2xl shadow-card p-4">
              <h3 className="font-bold text-foreground mb-3 flex items-center gap-2">
                <Tag className="w-4 h-4 text-primary" />
                Recent Tokens
              </h3>
              <div className="space-y-2">
                {todayOrders.slice(0, 10).map(o => (
                  <div key={o.id} className="flex items-center justify-between py-1">
                    <span className="font-bold text-amber-600 text-sm">{o.tokenNumber}</span>
                    <span className="text-xs text-muted-foreground">{o.user.fullName}</span>
                    <span className="text-xs font-semibold text-primary">₹{o.total}</span>
                  </div>
                ))}
                {todayOrders.length === 0 && <p className="text-sm text-muted-foreground text-center py-2">No tokens today</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function OrderCard({
  order, onUpdateStatus, onMarkPaid,
}: {
  order: Order;
  onUpdateStatus: (id: string, status: Order['status']) => void;
  onMarkPaid: (id: string) => void;
}) {
  const next = nextStatus[order.status];

  return (
    <div className="bg-card rounded-2xl shadow-card overflow-hidden">
      <div className="gradient-primary px-4 py-3 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-white font-bold text-sm">#{order.id}</p>
            <span className="bg-white/20 text-white text-xs font-black px-2 py-0.5 rounded-full tracking-wider">{order.tokenNumber}</span>
          </div>
          <p className="text-sky-300 text-xs">{new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusColors[order.status]}`}>
          {statusEmoji[order.status]} {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </span>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 gradient-primary rounded-full flex items-center justify-center flex-shrink-0">
            <User2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-bold text-sm text-foreground">{order.user.fullName}</p>
            <p className="text-xs text-muted-foreground">
              {order.user.email && <span>{order.user.email} · </span>}
              {order.user.department} · {order.user.year} ·
              <span className="capitalize ml-1 font-medium text-primary">{order.user.role}</span>
            </p>
          </div>
        </div>

        <div className="bg-muted rounded-xl p-3 space-y-1.5">
          {order.items.map(({ item, quantity }) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-foreground">{item.name} × {quantity}</span>
              <span className="font-semibold text-foreground">₹{item.price * quantity}</span>
            </div>
          ))}
          <div className="h-px bg-border" />
          <div className="flex justify-between font-bold">
            <span className="text-foreground">Total</span>
            <span className="text-primary">₹{order.total}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <div className={`flex-1 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold ${order.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
            {order.paymentStatus === 'paid' ? <><CreditCard className="w-3.5 h-3.5" /> UPI Paid</> : <><Banknote className="w-3.5 h-3.5" /> Cash</>}
          </div>
          <div className="flex-1 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-50 text-blue-700">
            <Clock className="w-3.5 h-3.5" />
            {order.estimatedPickup}
          </div>
        </div>

        <div className="flex gap-2">
          {next && (
            <button
              onClick={() => onUpdateStatus(order.id, next)}
              className="flex-1 py-2.5 gradient-primary text-white rounded-xl text-xs font-bold shadow-sm active:scale-95 transition-all"
            >
              {nextStatusLabel[order.status]}
            </button>
          )}
          {order.paymentStatus === 'cod' && order.status !== 'delivered' && (
            <button
              onClick={() => onMarkPaid(order.id)}
              className="flex-1 py-2.5 bg-emerald-500 text-white rounded-xl text-xs font-bold active:scale-95 transition-all"
            >
              Mark Paid
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function AddMenuItemForm({ onAdd }: { onAdd: (item: MenuItem) => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<MenuItem['category']>('snacks');
  const [isVeg, setIsVeg] = useState(true);

  const handleAdd = () => {
    if (!name.trim() || !price) return;
    const newItem: MenuItem = {
      id: `custom_${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      price: parseInt(price),
      category,
      image: defaultMenuItems.find(i => i.category === category)?.image ?? defaultMenuItems[0].image,
      isVeg,
      isEnabled: true,
    };
    onAdd(newItem);
    setName(''); setDescription(''); setPrice('');
  };

  return (
    <div className="bg-card rounded-2xl shadow-card p-4 mb-4 space-y-3">
      <h3 className="font-bold text-foreground text-sm">Add New Item</h3>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Item Name" className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
      <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
      <div className="flex gap-2">
        <input value={price} onChange={e => setPrice(e.target.value)} placeholder="Price ₹" type="number" className="flex-1 px-3 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        <select value={category} onChange={e => setCategory(e.target.value as MenuItem['category'])} className="flex-1 px-3 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none">
          {['breakfast', 'lunch', 'dinner', 'snacks', 'drinks'].map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="flex gap-2">
        {[true, false].map(v => (
          <label key={String(v)} className={`flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 cursor-pointer ${isVeg === v ? 'border-primary bg-primary/5' : 'border-border'}`}>
            <div className={`w-3 h-3 rounded-full ${v ? 'bg-emerald-500' : 'bg-red-500'}`} />
            <input type="radio" checked={isVeg === v} onChange={() => setIsVeg(v)} className="sr-only" />
            <span className="text-sm font-medium text-foreground">{v ? 'Veg' : 'Non-Veg'}</span>
          </label>
        ))}
      </div>
      <button onClick={handleAdd} className="w-full py-2.5 gradient-primary text-white rounded-xl font-bold text-sm">
        Add to Menu
      </button>
    </div>
  );
}
