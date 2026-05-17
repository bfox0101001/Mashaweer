import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, ChevronRight, Store, CheckCircle, Home, Edit3, ListChecks, User, Clock, Bell, Search, MapPin, X, Plus, Trash2, Truck, MessageSquare, Send, LogOut, Navigation, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { NotificationPanel } from './NotificationPanel';

export function ClientView() {
  const [activeTab, setActiveTab] = useState<'home' | 'custom' | 'cart' | 'orders' | 'profile' | 'notifications'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [zones, setZones] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedZone, setSelectedZone] = useState<number | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<any | null>(null);
  const [drivers, setDrivers] = useState<any[]>([]);
  
  const [settings, setSettings] = useState<any>({});
  const [cart, setCart] = useState<{item: any, quantity: number}[]>([]);
  
  const [customStores, setCustomStores] = useState<{storeName: string, items: string[]}[]>([{ storeName: '', items: [''] }]);
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [profile, setProfile] = useState<{name: string, phone: string, address: string}>({
    name: '',
    phone: '',
    address: ''
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    fetch('/api/users/client-1')
      .then(r => r.json())
      .then(data => {
        setProfile({
          name: data.name || '',
          phone: data.phone || '',
          address: data.address || ''
        });
      })
      .catch(() => {});
  }, []);

  const saveProfile = async () => {
    setIsSavingProfile(true);
    try {
      const res = await fetch('/api/users/client-1', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      if (res.ok) alert('تم حفظ البيانات بنجاح');
    } catch (e) {
      alert('خطأ في حفظ البيانات');
    } finally {
      setIsSavingProfile(false);
    }
  };
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [ordersTab, setOrdersTab] = useState<'active' | 'history'>('active');
  const [sortBy, setSortBy] = useState<'rating' | 'delivery'>('rating');

  const addCustomStore = () => {
    setCustomStores([...customStores, { storeName: '', items: [''] }]);
  };

  const addCustomItemToStore = (storeIdx: number) => {
    const newStores = [...customStores];
    newStores[storeIdx].items.push('');
    setCustomStores(newStores);
  };

  const updateCustomStoreName = (storeIdx: number, name: string) => {
    const newStores = [...customStores];
    newStores[storeIdx].storeName = name;
    setCustomStores(newStores);
  };

  const updateCustomItemName = (storeIdx: number, itemIdx: number, name: string) => {
    const newStores = [...customStores];
    newStores[storeIdx].items[itemIdx] = name;
    setCustomStores(newStores);
  };

  const removeStore = (storeIdx: number) => {
    setCustomStores(customStores.filter((_, i) => i !== storeIdx));
  };

  const removeItem = (storeIdx: number, itemIdx: number) => {
    const newStores = [...customStores];
    newStores[storeIdx].items = newStores[storeIdx].items.filter((_, i) => i !== itemIdx);
    setCustomStores(newStores);
  };
  const [trackingOrder, setTrackingOrder] = useState<any | null>(null);
  const [trackingStep, setTrackingStep] = useState(0);

  const getStepIndex = (status: string) => {
    const steps = ['preparing', 'on_the_way', 'five_mins', 'arrived', 'delivered'];
    return steps.indexOf(status);
  };
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [chatOrder, setChatOrder] = useState<any | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<any[]>([]);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  const navigate = useNavigate();

  const handleLogout = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = '/';
    }
  };

  const fetchDrivers = () => {
    fetch('/api/drivers').then(r => r.json()).then(setDrivers);
  };

  const fetchNotifications = () => {
    fetch('/api/notifications').then(r => r.json()).then(data => {
      // Filter notifications related to my orders
      const myOrderIds = myOrders.map(o => o.id);
      const filtered = data.filter((n: any) => myOrderIds.includes(n.order_id));
      setNotifications(prev => {
        return filtered;
      });
    });
  };

  const fetchChatHistory = (orderId: string) => {
    fetch(`/api/messages/${orderId}`).then(r => r.json()).then(setChatHistory).catch(() => {});
  };

  useEffect(() => {
    if (chatOrder) {
      fetchChatHistory(chatOrder.id);
      const poll = setInterval(() => fetchChatHistory(chatOrder.id), 3000);
      return () => clearInterval(poll);
    }
  }, [chatOrder]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !chatOrder) return;
    
    const text = chatMessage;
    setChatMessage('');
    
    await fetch(`/api/messages/${chatOrder.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender: 'customer', text })
    });
    fetchChatHistory(chatOrder.id);
  };

  useEffect(() => {
    fetch('/api/restaurants').then(r => r.json()).then(setRestaurants);
    fetch('/api/categories').then(r => r.json()).then(setCategories);
    fetch('/api/zones').then(r => r.json()).then(setZones);
    fetch('/api/menu').then(r => r.json()).then(setMenuItems);
    fetch('/api/settings').then(r => r.json()).then(setSettings);
    fetchMyOrders();
    fetchDrivers();
    fetchNotifications();
    const poll = setInterval(() => {
      fetchMyOrders();
      fetchDrivers();
      fetchNotifications();
    }, 5000);

    const bannerTimer = setInterval(() => {
      setCurrentBannerIndex(prev => (prev + 1) % (banners.length || 1));
    }, 4000);

    return () => {
      clearInterval(poll);
      clearInterval(bannerTimer);
    };
  }, []);

  const fetchMyOrders = () => {
    fetch('/api/orders?user_id=client-1').then(r => r.json()).then(data => {
      setMyOrders(data);
    });
  };

  const addToCart = (item: any) => {
    setCart(prev => {
      const existing = prev.find(p => p.item.id === item.id);
      if (existing) {
        return prev.map(p => p.item.id === item.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const cartTotal = cart.reduce((sum, c) => sum + (c.item.price * c.quantity), 0);

  const removeFromCart = (itemId: number) => {
    setCart(prev => prev.filter(p => p.item.id !== itemId));
  };

  const updateQuantity = (itemId: number, delta: number) => {
    setCart(prev => prev.map(p => {
      if (p.item.id === itemId) {
        const newQty = Math.max(0, p.quantity + delta);
        return { ...p, quantity: newQty };
      }
      return p;
    }).filter(p => p.quantity > 0));
  };

  const [customOrdersInCart, setCustomOrdersInCart] = useState<any[]>([]);

  const addCustomOrderToCartLocal = (e: React.FormEvent) => {
    e.preventDefault();
    if (customStores.length === 0 || !customStores[0].storeName) return alert('يرجى إضافة متجر وصنف واحد على الأقل');
    setCustomOrdersInCart(prev => [...prev, { stores: [...customStores], id: Date.now() }]);
    setCustomStores([{ storeName: '', items: [''] }]);
    alert('تم إضافة الطلب المخصوص إلى السلة');
    setActiveTab('cart');
  };

  const removeCustomOrderFromCart = (id: number) => {
    setCustomOrdersInCart(prev => prev.filter(o => o.id !== id));
  };

  useEffect(() => {
    if (profile.name && !customerName) setCustomerName(profile.name);
    if (profile.address && !address) setAddress(profile.address);
  }, [profile]);

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 && customOrdersInCart.length === 0) return alert('عربة التسوق فارغة!');
    
    // Simulate customer location near Cairo randomly
    const lat = 30.044 + (Math.random() - 0.5) * 0.05;
    const lng = 31.235 + (Math.random() - 0.5) * 0.05;

    const orderId = `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // If there are both custom and regular items, we treat it as custom if any custom exists?
    // Actually, let's just make multiple orders if needed, or one big custom order.
    // For simplicity, let's treat it as one order. If custom exists, is_custom = 1.
    const isCustom = customOrdersInCart.length > 0;

    // Custom details is an array of objects: { storeName, items: [] }
    const payload = {
      id: orderId,
      customer_name: customerName,
      address,
      lat,
      lng,
      total: isCustom ? 0 : cartTotal,
      is_custom: isCustom,
      custom_details: isCustom ? JSON.stringify(customOrdersInCart.flatMap(c => c.stores)) : '',
      items: cart.map(c => ({ id: c.item.id, quantity: c.quantity, price: c.item.price })),
      zone_id: selectedZone,
      user_id: 'client-1'
    };

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if(res.ok) {
      alert(`تم تأكيد الطلب بنجاح! رقم الطلب: ${orderId}`);
      setCart([]);
      setCustomOrdersInCart([]);
      fetchMyOrders();
      setActiveTab('orders');
    }
  };

  const handleReorder = (order: any) => {
    if (order.is_custom) {
      try {
        const stores = JSON.parse(order.custom_details || '[]');
        setCustomOrdersInCart(prev => [...prev, { stores, id: Date.now() }]);
        setActiveTab('cart');
      } catch(e) {}
    } else {
      const newCart = [...cart];
      if (order.items) {
        order.items.forEach((it: any) => {
          const menuItem = menuItems.find(m => m.id === it.menu_item_id);
          if (menuItem) {
            const existing = newCart.find(p => p.item.id === menuItem.id);
            if (existing) {
               existing.quantity += it.quantity;
            } else {
               newCart.push({ item: menuItem, quantity: it.quantity });
            }
          }
        });
        setCart(newCart);
        setActiveTab('cart');
      }
    }
  };

  const acceptCustomOrderPricing = async (orderId: string) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'preparing' })
    });
    alert('تم الدفع/الموافقة بنجاح. جاري التجهيز!');
    fetchMyOrders();
  };

  const brandColor = settings.brand_color || '#84cc16';
  const brandName = settings.brand_name || 'توصيل سريع';
  const brandLogo = settings.brand_logo;

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending_pricing': return 'جاري تحديد السعر';
      case 'awaiting_payment': return 'في انتظار الدفع';
      case 'preparing': return 'بيجهز';
      case 'on_the_way': return 'في الطريق';
      case 'five_mins': return '٥ دقايق ويوصل';
      case 'arrived': return 'وصلت';
      case 'delivered': return 'تم التسليم';
      default: return status;
    }
  };

  const activeOrders = myOrders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const historyOrders = myOrders.filter(o => o.status === 'delivered' || o.status === 'cancelled');

  const banners = [
    settings.banner_image_1,
    settings.banner_image_2,
    settings.banner_image_3
  ].filter(Boolean);

  if (banners.length === 0) {
    banners.push("https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80");
  }

  // Get driver for tracking
  const assignedDriver = trackingOrder ? drivers.find(d => d.id === trackingOrder.assigned_driver_id) : null;
  const activeDriver = assignedDriver || drivers.find(d => d.is_online);

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 font-sans pb-24 text-slate-900">
      <header className="bg-white shadow-sm sticky top-0 z-10 border-b border-slate-100">
        <div className="max-w-md mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              {selectedRestaurant && activeTab === 'home' && (
                <button onClick={() => setSelectedRestaurant(null)} className="p-1 rounded-full hover:bg-slate-100 mr-[-6px]">
                  <ChevronRight className="w-6 h-6 text-slate-600" />
                </button>
              )}
              {brandLogo ? (
                <img src={brandLogo} alt="Logo" className="h-8 w-auto object-contain" />
              ) : (
                <h1 className="text-xl font-black tracking-tight" style={{ color: brandColor }}>
                  {selectedRestaurant && activeTab === 'home' ? selectedRestaurant.name : brandName}
                </h1>
              )}
            </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveTab('notifications')} 
              className={`relative p-2 rounded-xl transition-all ${activeTab === 'notifications' ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 border border-slate-100'}`}
            >
               <Bell className="w-5 h-5" />
               {activeOrders.length > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>}
            </button>
            <button 
              onClick={() => setActiveTab('profile')} 
              className={`p-2 rounded-xl transition-all ${activeTab === 'profile' ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 border border-slate-100 text-slate-500 hover:text-slate-900'}`}
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6">
        {/* Chat Modal Overlay */}
        {chatOrder && (
          <div className="fixed inset-0 z-[110] flex flex-col bg-white">
            <div className="bg-slate-900 p-6 rounded-b-3xl shadow-2xl flex justify-between items-center text-white">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-slate-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black leading-none">محادثة المندوب</h2>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase">Order #{chatOrder.id}</p>
                  </div>
               </div>
               <button onClick={() => setChatOrder(null)} className="p-3 bg-slate-800 rounded-2xl hover:bg-slate-700 transition">
                 <X className="w-6 h-6" />
               </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
               {chatHistory.length === 0 ? (
                 <div className="h-full flex flex-col items-center justify-center text-slate-300">
                    <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
                    <p className="text-sm font-bold">لا توجد رسائل بعد</p>
                 </div>
               ) : (
                 chatHistory.map((msg, i) => (
                   <div key={i} className={`flex ${msg.sender === 'customer' ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[85%] p-4 rounded-[1.5rem] text-sm shadow-sm border ${
                        msg.sender === 'customer' 
                          ? 'bg-blue-600 text-white rounded-tr-none border-blue-500' 
                          : 'bg-white text-slate-900 border-slate-100 rounded-tl-none'
                      }`}>
                        <p className="font-medium leading-relaxed">{msg.text}</p>
                        <p className={`text-[8px] mt-1.5 flex items-center gap-1 ${msg.sender === 'customer' ? 'text-blue-100' : 'text-slate-400 justify-end'}`}>
                          {new Date(msg.time).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                          {msg.sender === 'customer' && <CheckCircle className="w-2.5 h-2.5" />}
                        </p>
                      </div>
                   </div>
                 ))
               )}
            </div>

            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex gap-2">
              <input 
                type="text" 
                value={chatMessage}
                onChange={e => setChatMessage(e.target.value)}
                placeholder="اكتب رسالتك للمندوب..."
                className="flex-1 bg-slate-100 border-none rounded-2xl px-4 py-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button 
                type="submit"
                className="bg-blue-600 text-white w-14 h-14 rounded-2xl flex items-center justify-center hover:bg-blue-700 transition active:scale-95 shadow-lg shadow-blue-500/20"
              >
                <Send className="w-6 h-6" />
              </button>
            </form>
          </div>
        )}

        {/* Tracking Modal Overlay */}
        {trackingOrder && (
          <div className="fixed inset-0 z-[100] flex flex-col bg-slate-900">
            <div className="bg-white p-6 rounded-b-3xl shadow-2xl flex justify-between items-center">
               <div>
                 <h2 className="text-xl font-black text-slate-900">تتبع الطلب {trackingOrder.id}</h2>
                 <p className="text-sm text-lime-600 font-bold">{getStatusText(trackingOrder.status)}</p>
               </div>
               <button onClick={() => setTrackingOrder(null)} className="p-3 bg-slate-100 rounded-2xl">
                 <X className="w-6 h-6" />
               </button>
            </div>
            <div className="flex-1 relative flex items-center justify-center bg-slate-100">
               {/* Tracking Map Replacement */}
               <div className="text-center space-y-4 pt-32">
                 <div className="w-32 h-32 bg-slate-200 rounded-full mx-auto flex items-center justify-center animate-pulse shadow-inner">
                   <MapPin className="w-12 h-12 text-slate-400" />
                 </div>
                 <p className="text-slate-500 font-bold text-sm">يتم تتبع الطلب في الخلفية</p>
               </div>
               
               {/* Tracking Steps Animation */}
              <div className="absolute top-6 left-4 right-4 animate-in fade-in slide-in-from-top-5 duration-500">
                <div className="bg-white/95 backdrop-blur-md p-4 rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
                  <div className="flex justify-between items-start relative px-2">
                    <div className="absolute top-[18px] left-[10%] right-[10%] h-1 bg-slate-100 rounded-full z-0">
                      <div 
                        className="h-full bg-lime-500 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${Math.max(0, getStepIndex(trackingOrder.status)) * 25}%` }}
                      />
                    </div>
                    {['preparing', 'on_the_way', 'five_mins', 'arrived', 'delivered'].map((step, idx) => {
                      const isActive = getStepIndex(trackingOrder.status) >= idx;
                      const isCurrent = getStepIndex(trackingOrder.status) === idx;
                      return (
                        <div key={step} className="flex flex-col items-center gap-2 z-10">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-500 ${isActive ? 'bg-lime-500 shadow-lg shadow-lime-500/40 text-white' : 'bg-white text-slate-300 border-2 border-slate-50'}`}>
                            {idx === 0 && <Clock className="w-4 h-4" />}
                            {idx === 1 && <Truck className="w-4 h-4" />}
                            {idx === 2 && <span className="text-[10px] font-black">5m</span>}
                            {idx === 3 && <MapPin className="w-4 h-4" />}
                            {idx === 4 && <CheckCircle className="w-4 h-4" />}
                          </div>
                          <p className={`text-[10px] font-black whitespace-nowrap transition-colors ${isCurrent ? 'text-lime-600' : 'text-slate-400'}`}>
                            {idx === 0 && 'تجهيز'}
                            {idx === 1 && 'استلام'}
                            {idx === 2 && 'قربنا'}
                            {idx === 3 && 'وصول'}
                            {idx === 4 && 'تم'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Map Recenter Button */}
              <button 
                onClick={() => {
                  const currentOrder = trackingOrder;
                  setTrackingOrder(null);
                  setTimeout(() => setTrackingOrder(currentOrder), 10);
                }}
                className="absolute top-32 right-4 p-3 bg-white rounded-2xl shadow-xl border border-slate-100 hover:bg-slate-50 transition-all active:scale-95 z-20"
                title="إعادة التمركز"
              >
                <Navigation className="w-6 h-6 text-blue-600" />
              </button>

              <div className="absolute bottom-6 left-4 right-4 animate-in slide-in-from-bottom-5 duration-500">
                 <div className="bg-white/95 backdrop-blur-md p-4 rounded-3xl shadow-2xl border border-white/50">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-lime-500 rounded-2xl flex items-center justify-center shadow-lg shadow-lime-500/20">
                          <Truck className="text-white w-7 h-7" />
                       </div>
                       <div className="flex-1">
                          <p className="font-black text-slate-900 text-base">{activeDriver?.name || 'جاري البحث عن مندوب...'}</p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                             <div className="w-1.5 h-1.5 rounded-full bg-lime-500 animate-pulse"></div>
                             <p className="text-[11px] text-lime-600 font-black uppercase tracking-wider">{getStatusText(trackingOrder.status)}</p>
                          </div>
                       </div>
                       <div className="text-left">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">الوصول المتوقع</p>
                          <p className="text-sm font-black text-slate-900">٨ - ١٢ دقيقة</p>
                       </div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-black text-slate-900 mb-6">التنبيهات</h2>
            <NotificationPanel notifications={notifications} brandColorClass="text-lime-600" brandBgClass="bg-lime-50" />
          </div>
        )}

        {/* Home Tab */}
        {activeTab === 'home' && (
          <div className="space-y-8">
            {!selectedRestaurant ? (
              <>
                <div className="w-full h-52 relative overflow-hidden rounded-[2.5rem] shadow-xl group" dir="ltr">
                  <div 
                    className="flex h-full transition-transform duration-700 ease-in-out cursor-pointer" 
                    style={{ transform: `translateX(${currentBannerIndex * 100}%)` }}
                    onClick={() => {
                      const link = [settings.banner_link_1, settings.banner_link_2, settings.banner_link_3][currentBannerIndex];
                      if (link) window.open(link, '_blank');
                      else setActiveTab('custom');
                    }}
                  >
                    {banners.map((url, i) => (
                      <div key={i} className="min-w-full h-full relative shrink-0">
                        <img src={url} alt={`Banner ${i+1}`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"></div>
                        <div dir="rtl" className="absolute bottom-8 right-8 left-8 text-white">
                          <div className="bg-lime-500 w-fit px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-3 shadow-lg shadow-lime-500/30">عرض اليوم</div>
                          <p className="text-3xl font-black leading-tight tracking-tight">استمتع بخصم ٣٠٪<br/>على أسرع دليفري في مصر</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2">
                    {banners.map((_, i) => (
                      <button 
                        key={i} 
                        onClick={() => setCurrentBannerIndex(i)}
                        className={`transition-all duration-300 rounded-full ${currentBannerIndex === i ? 'bg-white w-6 h-1.5' : 'bg-white/40 w-1.5 h-1.5'}`}
                      />
                    ))}
                  </div>
                </div>
                
                {/* Categories Scroll */}
                <div className="space-y-4 overflow-hidden">
                  <div className="flex justify-between items-center px-1">
                    <h2 className="text-xl font-black text-slate-800">التصنيفات</h2>
                    {selectedCategory && (
                      <button 
                        onClick={() => setSelectedCategory(null)}
                        className="text-[10px] font-black text-lime-600 bg-lime-50 px-3 py-1 rounded-full"
                      >
                        إظهار الكل
                      </button>
                    )}
                  </div>
                  <div className="flex gap-4 overflow-x-auto pb-4 px-1 no-scrollbar scroll-smooth">
                    {categories.map(cat => (
                      <button 
                        key={cat.id}
                        onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                        className={`flex flex-col items-center gap-2 min-w-[80px] group transition-all ${selectedCategory === cat.id ? 'scale-110' : ''}`}
                      >
                        <div className={`w-16 h-16 rounded-[1.5rem] border-2 transition-all shadow-sm flex items-center justify-center p-2 
                          ${selectedCategory === cat.id ? 'border-lime-500 bg-lime-50 ring-4 ring-lime-500/10' : 'border-slate-100 bg-white group-hover:border-slate-300'}`}>
                          <img src={cat.image_url} alt={cat.name} className="w-full h-full object-contain" />
                        </div>
                        <span className={`text-[10px] font-black ${selectedCategory === cat.id ? 'text-lime-600 font-black' : 'text-slate-500 group-hover:text-slate-900'}`}>{cat.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="relative mt-2">
                  <input 
                    type="text"
                    placeholder="ابحث عن مطعم..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full bg-white border-2 border-slate-100 rounded-[2rem] py-4 pl-4 pr-12 text-sm font-bold focus:border-lime-500 outline-none transition"
                  />
                  <Search className="absolute right-4 top-4 w-6 h-6 text-slate-400" />
                </div>

                <div className="flex justify-between items-center mt-6">
                  <h2 className="text-2xl font-black text-slate-900 border-r-4 border-lime-500 pr-3">المطاعم</h2>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ترتيب:</span>
                    <select 
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="text-xs font-black text-slate-900 bg-white border border-slate-100 px-3 py-1.5 rounded-xl shadow-sm outline-none cursor-pointer"
                    >
                      <option value="rating">الأعلى تقييماً</option>
                      <option value="delivery">أقل تكلفة توصيل</option>
                    </select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pb-20">
                  {[...restaurants].filter(r => {
                    const matchesCat = !selectedCategory || r.category_id === selectedCategory;
                    const q = searchQuery.toLowerCase();
                    const matchesSearch = !q || (r.name && r.name.toLowerCase().includes(q)) || (r.description && r.description.toLowerCase().includes(q));
                    return matchesCat && matchesSearch;
                  }).sort((a, b) => {
                    if (sortBy === 'rating') return b.rating - a.rating;
                    return a.delivery_fee - b.delivery_fee;
                  }).map(res => (
                    <div 
                      key={res.id} 
                      onClick={() => setSelectedRestaurant(res)}
                      className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-slate-100 pb-4 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col group"
                    >
                      <div className="h-40 overflow-hidden relative">
                         <img src={res.image_url} alt={res.name} className="w-full h-full object-cover bg-slate-100 transition-transform duration-500 group-hover:scale-110" />
                         <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                            <span className="text-[10px] font-black text-slate-900">٤.٥</span>
                            <span className="text-[8px] text-yellow-500">★</span>
                         </div>
                         <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur px-2.5 py-1 rounded-xl text-[8px] text-white font-black">
                            {res.delivery_fee} ج.م توصيل
                         </div>
                      </div>
                      <div className="px-4 pt-4 flex flex-col flex-1">
                        <h3 className="font-black text-slate-900 line-clamp-1 group-hover:text-lime-600 transition-colors text-sm">{res.name}</h3>
                        <p className="text-slate-400 text-[9px] mt-1 line-clamp-1 font-bold leading-tight flex-1">{res.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="animate-in fade-in slide-in-from-bottom-5 duration-500 pb-10">
                <div className="w-full h-56 rounded-[2.5rem] bg-slate-200 overflow-hidden mb-8 relative shadow-2xl group">
                  <img src={selectedRestaurant.image_url} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-8">
                    <div className="text-white w-full">
                       <button onClick={() => setSelectedRestaurant(null)} className="absolute top-6 right-6 w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30 hover:bg-white/40 transition">
                         <ChevronRight className="w-6 h-6" />
                       </button>
                       <div className="flex justify-between items-end">
                         <div>
                            <h2 className="text-3xl font-black mb-2 tracking-tighter">{selectedRestaurant.name}</h2>
                            <p className="text-sm opacity-90 font-medium leading-relaxed max-w-[80%]">{selectedRestaurant.description}</p>
                         </div>
                         <div className="bg-lime-500 text-white px-4 py-2 rounded-2xl text-center shadow-lg shadow-lime-500/30">
                            <p className="text-[10px] font-black uppercase opacity-80 mb-0.5">التقييم</p>
                            <p className="text-lg font-black leading-none">٤.٨</p>
                         </div>
                       </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-12">
                   {(() => {
                     const resMenu = menuItems.filter(i => i.restaurant_id === selectedRestaurant.id);
                     const categories = Array.from(new Set(resMenu.map(m => m.category || 'الوجبات الرئيسية')));
                     
                     return categories.map(cat => (
                       <div key={cat} className="space-y-4">
                         <div className="flex items-center gap-3">
                           <div className="h-px bg-slate-100 flex-1"></div>
                           <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">{cat}</h4>
                           <div className="h-px bg-slate-100 flex-1"></div>
                         </div>
                         <div className="grid grid-cols-1 gap-4">
                            {resMenu.filter(m => m.category === cat).map(item => (
                              <div key={item.id} className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-slate-100 flex p-4 gap-4 hover:shadow-md transition-all active:scale-[0.98]">
                                <img src={item.image_url} alt={item.name} className="w-24 h-24 object-cover rounded-2xl bg-slate-50 shadow-inner" />
                                <div className="flex-1 flex flex-col justify-between py-1">
                                  <div>
                                    <h3 className="font-black text-slate-900 text-lg leading-tight">{item.name}</h3>
                                    <p className="text-slate-400 text-[11px] mt-1 line-clamp-2 leading-snug">{item.description}</p>
                                  </div>
                                  <div className="flex justify-between items-end mt-4">
                                    <div className="flex flex-col">
                                       <span className="text-[9px] text-slate-400 font-bold uppercase leading-none mb-1">السعر</span>
                                       <span className="font-black text-lg text-slate-900 leading-none">{item.price} <span className="text-[10px] text-slate-400">ج.م</span></span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {cart.find(c => c.item.id === item.id) ? (
                                        <div className="flex items-center bg-slate-100 rounded-full p-1.5 gap-3 shadow-inner">
                                          <button 
                                            onClick={() => updateQuantity(item.id, -1)}
                                            className="w-8 h-8 rounded-xl bg-white flex justify-center items-center text-slate-900 shadow-sm active:scale-95 transition"
                                          >
                                            <Trash2 className="w-4 h-4 text-red-500" />
                                          </button>
                                          <span className="text-sm font-black px-1">{cart.find(c => c.item.id === item.id)?.quantity}</span>
                                          <button 
                                            onClick={() => updateQuantity(item.id, 1)}
                                            className="w-8 h-8 rounded-xl text-white flex justify-center items-center shadow-lg active:scale-95 transition"
                                            style={{ backgroundColor: brandColor }}
                                          >
                                            <Plus className="w-4 h-4" />
                                          </button>
                                        </div>
                                      ) : (
                                        <button 
                                          onClick={() => addToCart(item)}
                                          className="w-12 h-12 rounded-2xl flex justify-center items-center text-white active:scale-95 transition-transform shadow-lg shadow-lime-500/20"
                                          style={{ backgroundColor: brandColor }}
                                        >
                                          <Plus className="w-6 h-6" />
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                         </div>
                       </div>
                     ));
                   })()}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Other Tabs omitted for brevity in response but should be preserved */}
        {activeTab === 'custom' && (
           <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
             <div className="flex justify-between items-center mb-6">
               <h2 className="text-xl font-black text-slate-900">طلب مخصوص</h2>
               <button 
                 type="button" 
                 onClick={addCustomStore}
                 className="px-4 py-2 rounded-xl bg-slate-900 text-white text-[10px] font-black hover:bg-black shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95 whitespace-nowrap"
               >
                 <Plus className="w-3 h-3 text-lime-400" /> إضافة متجر آخر
               </button>
             </div>
             
             <form onSubmit={addCustomOrderToCartLocal} className="space-y-8">
                <div className="space-y-8">
                  {customStores.map((store, sIdx) => (
                    <div key={sIdx} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 relative pt-10">
                      <button type="button" onClick={() => removeStore(sIdx)} className="absolute top-4 left-4 text-red-400 hover:text-red-600 transition p-1">
                        <Trash2 className="w-5 h-5" />
                      </button>
                      <div className="mb-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">اسم المتجر / الصيدلية / السوبر ماركت</label>
                        <input 
                          required placeholder="مثال: صيدلية كير، كارفور..." 
                          value={store.storeName}
                          onChange={e => updateCustomStoreName(sIdx, e.target.value)}
                          className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl focus:border-lime-500 transition-colors outline-none"
                        />
                      </div>
                      
                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">الأصناف المطلوبة</label>
                         {store.items.map((item, iIdx) => (
                           <div key={iIdx} className="flex gap-2 group">
                             <input 
                               required placeholder={`صنف رقم ${iIdx + 1}...`}
                               value={item}
                               onChange={e => updateCustomItemName(sIdx, iIdx, e.target.value)}
                               className="flex-1 p-4 bg-white border-2 border-slate-100 rounded-2xl focus:border-lime-500 transition-colors outline-none"
                             />
                             {store.items.length > 1 && (
                               <button type="button" onClick={() => removeItem(sIdx, iIdx)} className="p-2 text-slate-300 hover:text-red-400 transition">
                                 <Trash2 className="w-5 h-5" />
                               </button>
                             )}
                           </div>
                         ))}
                         <button 
                          type="button" 
                          onClick={() => addCustomItemToStore(sIdx)}
                          className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 text-sm font-bold hover:border-lime-300 hover:text-lime-600 transition-all flex items-center justify-center gap-2"
                         >
                           <Plus className="w-4 h-4" /> إضافة صنف آخر لهذا المتجر
                         </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button type="submit" className="w-full py-5 rounded-3xl font-black text-white shadow-2xl transition-all hover:scale-[1.02] active:scale-95 shadow-lime-500/20" style={{ backgroundColor: brandColor }}>إضافة طلب التفاصيل للسلة</button>
             </form>
           </div>
        )}

        {activeTab === 'cart' && (
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
            <h2 className="text-2xl font-black text-slate-900 mb-6">عربة التسوق</h2>
            {cart.length === 0 && customOrdersInCart.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                 <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                    <ShoppingBag className="w-10 h-10 text-slate-300" />
                 </div>
                 <h3 className="text-xl font-black text-slate-900">سلتك فارغة</h3>
                 <p className="text-sm font-bold text-slate-400">تصفح المطاعم واطلب وجبتك المفضلة الآن</p>
                 <button onClick={() => setActiveTab('home')} className="mt-6 px-8 py-3 bg-slate-900 text-white rounded-xl font-black text-sm hover:bg-slate-800 transition shadow-lg">تصفح المطاعم</button>
              </div>
            ) : (
              <div className="space-y-4">
                {customOrdersInCart.map(co => (
                  <div key={co.id} className="bg-blue-50 border border-blue-100 p-4 rounded-2xl relative">
                    <button onClick={() => removeCustomOrderFromCart(co.id)} className="absolute top-3 left-3 text-red-500">
                       <X className="w-4 h-4" />
                    </button>
                    <p className="font-black text-blue-900 text-sm mb-1">طلب مخصوص</p>
                    <div className="text-[10px] text-blue-700">
                       {co.stores.map((s: any, idx: number) => <span key={idx}>{s.storeName}{idx < co.stores.length - 1 ? '، ' : ''}</span>)}
                    </div>
                  </div>
                ))}
                
                {cart.map(c => (
                  <div key={c.item.id} className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl">
                    <div>
                      <p className="font-bold">{c.item.name}</p>
                      <div className="flex items-center gap-3 mt-1">
                         <button onClick={() => updateQuantity(c.item.id, -1)} className="text-slate-400 hover:text-red-500 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                         <span className="text-xs font-bold">{c.quantity}</span>
                         <button onClick={() => updateQuantity(c.item.id, 1)} className="text-slate-400 hover:text-lime-600 transition"><Plus className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                    <p className="font-black" style={{color: brandColor}}>{c.item.price * c.quantity} ج.م</p>
                  </div>
                ))}
                
                <div className="flex justify-between p-4 bg-slate-900 text-white rounded-2xl mt-6">
                  <span className="font-bold">الإجمالي الأساسي:</span>
                  <span className="font-black text-xl">{cartTotal} ج.م</span>
                </div>
                {customOrdersInCart.length > 0 && <p className="text-[10px] text-slate-400 text-center">* سيتم إضافة تكلفة الطلبات المخصوصة لاحقاً بواسطة المندوب</p>}
                
                <form onSubmit={placeOrder} className="space-y-4 mt-6 pt-6 border-t border-slate-100">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">منطقة التوصيل</label>
                      <select 
                        required
                        value={selectedZone || ''} 
                        onChange={(e) => setSelectedZone(parseInt(e.target.value))}
                        className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none transition-all appearance-none"
                      >
                        <option value="">اختر منطقة التوصيل...</option>
                        {zones.map(z => (
                          <option key={z.id} value={z.id}>{z.name} ({z.price} ج.م)</option>
                        ))}
                      </select>
                    </div>
                    <input required placeholder="الاسم" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full p-4 bg-slate-100 border-none rounded-2xl outline-none" />
                    <input required placeholder="العنوان" value={address} onChange={e => setAddress(e.target.value)} className="w-full p-4 bg-slate-100 border-none rounded-2xl outline-none" />
                    <button type="submit" className="w-full py-4 rounded-2xl font-black text-white shadow-lg active:scale-95 transition-all" style={{ backgroundColor: brandColor }}>تأكيد وإرسال الطلب</button>
                </form>
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex items-center p-1 bg-white rounded-2xl border border-slate-100 shadow-sm mb-6">
              <button 
                onClick={() => setOrdersTab('active')}
                className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${ordersTab === 'active' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400'}`}
              >
                الطلبات النشطة
              </button>
              <button 
                onClick={() => setOrdersTab('history')}
                className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${ordersTab === 'history' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400'}`}
              >
                المكتملة والملغاة
              </button>
            </div>

              {myOrders.filter(o => ordersTab === 'active' ? (o.status !== 'delivered' && o.status !== 'cancelled') : (o.status === 'delivered' || o.status === 'cancelled')).length === 0 && (
                <div className="py-20 text-center space-y-4 bg-white rounded-3xl border border-dashed border-slate-200">
                  <ShoppingBag className="w-12 h-12 text-slate-200 mx-auto" />
                  <p className="text-slate-400 font-bold">{ordersTab === 'active' ? 'لا يوجد طلبات نشطة حالياً' : 'سجل الطلبات فارغ'}</p>
                </div>
              )}

            {myOrders
              .filter(o => ordersTab === 'active' ? (o.status !== 'delivered' && o.status !== 'cancelled') : (o.status === 'delivered' || o.status === 'cancelled'))
              .map(order => (
                <div key={order.id} className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100 relative group overflow-hidden">
                  <div className="absolute top-0 right-0 w-2 h-full" style={{ backgroundColor: order.status === 'cancelled' ? '#ef4444' : brandColor }} />
                  <div className="flex justify-between mb-4">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">رقم الطلب: {order.id}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-xl font-black text-slate-900">{order.is_custom ? 'طلب مخصوص' : 'طلب مطعم'}</p>
                        {order.status === 'cancelled' && <span className="bg-red-50 text-red-500 text-[10px] font-black px-2 py-0.5 rounded-full border border-red-100">ملغي</span>}
                      </div>
                    </div>
                    <p className="text-xl font-black" style={{color: order.status === 'cancelled' ? '#ef4444' : brandColor}}>{order.total ? `${order.total} ج.م` : '...'}</p>
                  </div>
                <div className="active-order-history mt-2 pt-4 border-t border-slate-50">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2">تفاصيل الطلب</p>
                  {order.is_custom ? (
                    <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
                      {(() => {
                        try {
                          const stores = JSON.parse(order.custom_details || '[]');
                          return stores.map((s: any, idx: number) => (
                            <div key={idx} className="mb-2 last:mb-0">
                               <p className="font-bold text-slate-900">{s.storeName}:</p>
                               <p className="text-slate-500">{s.items.join('، ')}</p>
                            </div>
                          ));
                        } catch(e) { return order.custom_details; }
                      })()}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {order.items?.map((it: any, idx: number) => (
                        <div key={idx} className="flex justify-between text-xs">
                          <span className="text-slate-600">{it.name} x{it.quantity}</span>
                          <span className="font-bold">{it.price * it.quantity} ج.م</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {order.status === 'awaiting_payment' && (
                  <div className="mt-4 p-4 bg-orange-50 rounded-2xl border border-orange-100 animate-in fade-in zoom-in duration-300">
                    <p className="text-xs font-bold text-orange-700 mb-3 flex items-center gap-2">
                       <Clock className="w-4 h-4" /> المندوب حدد السعر وهو {order.total} ج.م
                    </p>
                    <button 
                      onClick={() => acceptCustomOrderPricing(order.id)}
                      className="w-full py-4 rounded-xl bg-orange-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 active:scale-95 transition-all"
                    >
                      <CheckCircle className="w-5 h-5" /> دفع وتأكيد الطلب
                    </button>
                  </div>
                )}

                {order.status !== 'delivered' && order.status !== 'cancelled' && (
                   <div className="mt-4 flex gap-2">
                      {['pending_pricing', 'awaiting_payment', 'preparing'].includes(order.status) && (
                         <button 
                          onClick={async () => {
                            if(confirm('هل أنت متأكد من إلغاء الطلب؟')) {
                               const res = await fetch(`/api/orders/${order.id}/cancel`, { method: 'POST' });
                               if(res.ok) {
                                 fetchMyOrders();
                               } else {
                                 const err = await res.json();
                                 alert(err.error);
                               }
                            }
                          }}
                          className="flex-1 py-3 px-4 rounded-xl text-red-500 font-bold text-xs bg-red-50 border border-red-100 hover:bg-red-100 transition"
                         >
                           إلغاء
                         </button>
                      )}
                      {(order.status !== 'pending_pricing' && order.status !== 'awaiting_payment') || order.is_custom ? (
                        <>
                          {(order.status !== 'pending_pricing' && order.status !== 'awaiting_payment') && (
                            <button 
                              onClick={() => setTrackingOrder(order)}
                              className="flex-[2] py-3 rounded-xl bg-slate-900 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg"
                            >
                              <MapPin className="w-3.5 h-3.5 text-lime-400" /> تتبع
                            </button>
                          )}
                          <button 
                            onClick={() => setChatOrder(order)}
                            className="flex-1 py-3 rounded-xl bg-blue-50 text-blue-600 font-black text-xs flex items-center justify-center gap-2 border border-blue-100 hidden md:flex"
                            style={{ display: 'flex' }}
                          >
                            <MessageSquare className="w-3.5 h-3.5" /> دردشة
                          </button>
                        </>
                      ) : null}
                   </div>
                )}
                {(order.status === 'delivered' || order.status === 'cancelled') && (
                   <div className="mt-4">
                     <button
                       onClick={() => handleReorder(order)}
                       className="w-full py-3 rounded-xl bg-slate-900 text-white font-black text-xs hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 focus:ring-2 focus:ring-offset-2 flex-row-reverse shadow-lg"
                     >
                       إعادة الطلب
                     </button>
                   </div>
                )}
              </div>
            ))}
          </div>
        )}
        {activeTab === 'profile' && (
          <div className="space-y-6 animate-in slide-in-from-bottom-10 duration-500 pb-20">
            <div className="bg-white p-8 rounded-[3rem] shadow-xl border border-slate-100 flex flex-col items-center text-center">
               <div className="w-24 h-24 bg-slate-900 rounded-[2rem] flex items-center justify-center text-3xl font-black text-white shadow-2xl mb-6 relative group overflow-hidden">
                  <div className="absolute inset-0 bg-lime-500 translate-y-full group-hover:translate-y-0 transition-transform"></div>
                  <span className="relative z-10">{customerName?.charAt(0).toUpperCase() || '👤'}</span>
               </div>
               <h2 className="text-2xl font-black text-slate-900">{customerName || 'مستخدم جديد'}</h2>
               <p className="text-sm text-slate-400 mt-1">{address || 'لم يتم تحديد عنوان'}</p>
               
               <div className="grid grid-cols-2 gap-4 w-full mt-10">
                  <div className="bg-slate-50 p-6 rounded-3xl text-center border border-slate-100">
                     <p className="text-[10px] font-black text-slate-400 uppercase mb-1">الطلبات</p>
                     <p className="text-xl font-black text-slate-900">{myOrders.length}</p>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-3xl text-center border border-slate-100">
                     <p className="text-[10px] font-black text-slate-400 uppercase mb-1">النشطة</p>
                     <p className="text-xl font-black text-slate-900">{activeOrders.length}</p>
                  </div>
               </div>
               
               <div className="w-full mt-10 space-y-4 text-right">
                  <p className="text-xs font-black text-slate-400 uppercase pr-2">البيانات الأساسية</p>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 mr-2">الاسم</label>
                      <input 
                        placeholder="الاسم" 
                        value={profile.name} 
                        onChange={e => setProfile({...profile, name: e.target.value})} 
                        className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 focus:border-lime-500 outline-none text-sm transition-all font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 mr-2">رقم الهاتف</label>
                      <input 
                        placeholder="رقم الهاتف" 
                        value={profile.phone} 
                        onChange={e => setProfile({...profile, phone: e.target.value})} 
                        className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 focus:border-lime-500 outline-none text-sm transition-all text-left font-bold" 
                        dir="ltr"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 mr-2">العنوان الافتراضي</label>
                      <textarea 
                        placeholder="العنوان الافتراضي" 
                        value={profile.address} 
                        onChange={e => setProfile({...profile, address: e.target.value})} 
                        className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 focus:border-lime-500 outline-none text-sm transition-all font-bold h-24 resize-none"
                      />
                    </div>
                    
                    <button 
                      onClick={saveProfile}
                      disabled={isSavingProfile}
                      className="w-full py-4 mt-2 bg-slate-900 text-white rounded-2xl font-black text-sm shadow-xl flex items-center justify-center gap-2 hover:bg-black transition-all active:scale-95 disabled:opacity-50"
                    >
                      {isSavingProfile ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5 text-lime-400" />}
                      حفظ التغييرات
                    </button>
                  </div>
               </div>

            <button 
             onClick={handleLogout}
             className="w-full mt-10 py-5 bg-red-50 text-red-500 rounded-[2rem] font-black text-sm flex items-center justify-center gap-2 hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-500/5 group"
            >
              <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> 
              تسجيل الخروج
            </button>
            </div>
            
            <button onClick={() => navigate('/admin')} className="w-full py-4 rounded-2xl border-2 border-slate-100 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition">
               دخول لوحة الإدارة (تجريبي)
            </button>
          </div>
        )}
      </main>

      {/* Integrated WhatsApp Support UI */}
      <div className="fixed bottom-28 left-6 z-40 group">
         <div className="absolute bottom-full left-0 mb-4 scale-0 group-hover:scale-100 transition-transform origin-bottom-left">
            <div className="bg-white p-4 rounded-2xl shadow-2xl border border-slate-100 min-w-[200px]">
               <p className="font-black text-slate-900 text-sm mb-1">دعم فني مباشر</p>
               <p className="text-xs text-slate-500 mb-3 leading-relaxed">تحدث مع خدمه العملاء عبر واتساب لأي استفسار</p>
              <a 
                href={`https://wa.me/+201284972233`} 
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-2 bg-[#25D366] text-white text-center rounded-xl text-[10px] font-black shadow-lg shadow-green-500/20"
              >
                فتح المحادثة الآن
              </a>
            </div>
         </div>
         <button 
           className="w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all text-white"
         >
           <MessageSquare className="w-6 h-6" />
         </button>
      </div>

      {/* Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white shadow-2xl border-t border-slate-100 flex justify-between items-center px-4 py-3 z-50 rounded-t-[2.5rem]">
        {[
          { id: 'home', icon: Home, label: 'الرئيسية' },
          { id: 'cart', icon: ShoppingBag, label: 'السلة' },
          { id: 'custom', icon: Edit3, label: 'طلب مخصوص' },
          { id: 'notifications', icon: Bell, label: 'تنبيهات' },
          { id: 'orders', icon: ListChecks, label: 'طلباتي' }
        ].map((tab, idx) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex flex-col items-center gap-1 min-w-[50px] transition-all relative ${
                activeTab === tab.id ? 'scale-110 opacity-100 font-bold' : 'opacity-40 hover:opacity-100'
              } ${idx === 2 ? 'mt-[-40px] text-white p-4 rounded-full shadow-2xl border-4 border-white' : ''}`}
              style={{ 
                color: activeTab === tab.id ? (idx === 2 ? '#fff' : brandColor) : (idx === 2 ? '#fff' : ''),
                backgroundColor: idx === 2 ? (activeTab === 'custom' ? '#84cc16' : '#0f172a') : ''
              }}
            >
            <tab.icon className={`${idx === 2 ? 'w-8 h-8' : 'w-6 h-6'}`} />
            <span className="text-[10px] font-black">{tab.label}</span>
            {tab.id === 'cart' && (cart.length > 0 || customOrdersInCart.length > 0) && (
              <span className="absolute top-0 right-3 bg-red-500 text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                {cart.length + customOrdersInCart.length}
              </span>
            )}
            {tab.id === 'notifications' && activeOrders.some(o => o.status === 'arrived' || o.status === 'on_the_way') && (
               <span className="absolute top-0 right-5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
