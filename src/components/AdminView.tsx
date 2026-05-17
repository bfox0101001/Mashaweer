import React, { useState, useEffect } from 'react';
import { Settings, BookOpen, Store, Plus, Trash2, Edit2, Truck, Activity, LogOut, User, X, ListChecks, Menu, Search, Loader2, ChevronRight, CheckCircle, Clock, MapPin, BarChart3, TrendingUp, DollarSign, Users, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

import { NotificationPanel } from './NotificationPanel';

export function AdminView() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'settings' | 'restaurants' | 'categories' | 'zones' | 'menu' | 'users' | 'drivers' | 'orders' | 'reports' | 'notifications'>('dashboard');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [zones, setZones] = useState<any[]>([]);
  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [driverReports, setDriverReports] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [adminStats, setAdminStats] = useState<any>(null);
  const [menuSearch, setMenuSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingRestaurant, setEditingRestaurant] = useState<any | null>(null);
  const [editingMenu, setEditingMenu] = useState<any | null>(null);
  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [editingZone, setEditingZone] = useState<any | null>(null);
  const navigate = useNavigate();

  const fetchAdminStats = async () => {
    const res = await fetch('/api/admin/stats');
    if (res.ok) setAdminStats(await res.json());
  };

  const fetchMenu = async () => {
    const res = await fetch('/api/menu');
    if (res.ok) setMenuItems(await res.json());
  };

  const fetchRestaurants = async () => {
    const res = await fetch('/api/restaurants');
    if (res.ok) setRestaurants(await res.json());
  };

  const fetchCategories = async () => {
    const res = await fetch('/api/categories');
    if (res.ok) setCategories(await res.json());
  };

  const fetchZones = async () => {
    const res = await fetch('/api/zones');
    if (res.ok) setZones(await res.json());
  };

  const fetchDrivers = async () => {
    const res = await fetch('/api/drivers');
    if (res.ok) setDrivers(await res.json());
  };

  const fetchUsers = async () => {
    const res = await fetch('/api/users');
    if (res.ok) setUsers(await res.json());
  };

  const fetchOrders = async () => {
    const res = await fetch('/api/orders');
    if (res.ok) setAllOrders(await res.json());
  };

  const fetchReports = async () => {
    const res = await fetch('/api/reports/drivers');
    if (res.ok) setDriverReports(await res.json());
  };

  const fetchSettings = async () => {
    const res = await fetch('/api/settings');
    if(res.ok) setSettings(await res.json());
  };

  const fetchNotifications = async () => {
    const res = await fetch('/api/notifications');
    if (res.ok) {
       const data = await res.json();
       setNotifications(prev => {
          return data;
       });
    }
  };

  useEffect(() => {
    fetchRestaurants();
    fetchCategories();
    fetchZones();
    fetchMenu();
    fetchSettings();
    fetchDrivers();
    fetchUsers();
    fetchOrders();
    fetchReports();
    fetchAdminStats();
    fetchNotifications();
    const poll = setInterval(() => {
      fetchDrivers();
      fetchUsers();
      fetchOrders();
      fetchAdminStats();
      fetchNotifications();
    }, 5000);
    return () => clearInterval(poll);
  }, []);

  const updateUserRole = async (id: string, role: string) => {
    await fetch(`/api/users/${id}/role`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role })
    });
    fetchUsers();
    fetchDrivers();
  };

  const deleteUser = async (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا المستخدم؟")) {
      await fetch(`/api/users/${id}`, { method: 'DELETE' });
      fetchUsers();
      fetchDrivers();
    }
  };

  const saveSettings = async (updates: any) => {
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    fetchSettings();
    alert("تم حفظ الإعدادات");
  };

  const addRestaurant = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    await fetch('/api/restaurants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.get('name'),
        description: formData.get('description'),
        image_url: formData.get('image_url'),
        category_id: parseInt(formData.get('category_id') as string) || null,
        delivery_fee: parseFloat(formData.get('delivery_fee') as string) || 0
      })
    });
    form.reset();
    fetchRestaurants();
  };

  const addCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.get('name'),
        image_url: formData.get('image_url')
      })
    });
    form.reset();
    fetchCategories();
  };

  const updateCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await fetch(`/api/categories/${editingCategory.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.get('name'),
        image_url: formData.get('image_url')
      })
    });
    setEditingCategory(null);
    fetchCategories();
  };

  const deleteCategory = async (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذا التصنيف؟")) {
      await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      fetchCategories();
      fetchRestaurants();
    }
  };

  const addZone = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    await fetch('/api/zones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.get('name'),
        price: parseFloat(formData.get('price') as string) || 0
      })
    });
    form.reset();
    fetchZones();
  };

  const updateZone = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await fetch(`/api/zones/${editingZone.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.get('name'),
        price: parseFloat(formData.get('price') as string) || 0
      })
    });
    setEditingZone(null);
    fetchZones();
  };

  const deleteZone = async (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذه المنطقة؟")) {
      await fetch(`/api/zones/${id}`, { method: 'DELETE' });
      fetchZones();
    }
  };

  const updateRestaurant = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await fetch(`/api/restaurants/${editingRestaurant.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.get('name'),
        description: formData.get('description'),
        image_url: formData.get('image_url'),
        category_id: parseInt(formData.get('category_id') as string) || null,
        delivery_fee: parseFloat(formData.get('delivery_fee') as string) || 0
      })
    });
    setEditingRestaurant(null);
    fetchRestaurants();
  };

  const deleteRestaurant = async (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذا المطعم وكل وجباته؟")) {
      await fetch(`/api/restaurants/${id}`, { method: 'DELETE' });
      fetchRestaurants();
      fetchMenu();
    }
  };

  const addMenuItem = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    await fetch('/api/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.get('name'),
        description: formData.get('description'),
        price: parseFloat(formData.get('price') as string) || 0,
        image_url: formData.get('image_url'),
        category: formData.get('category'),
        restaurant_id: parseInt(formData.get('restaurant_id') as string) || null
      })
    });
    form.reset();
    fetchMenu();
  };

  const updateMenuItem = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await fetch(`/api/menu/${editingMenu.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.get('name'),
        description: formData.get('description'),
        price: parseFloat(formData.get('price') as string) || 0,
        image_url: formData.get('image_url'),
        category: formData.get('category'),
        restaurant_id: parseInt(formData.get('restaurant_id') as string) || null
      })
    });
    setEditingMenu(null);
    fetchMenu();
  };

  const deleteMenuItem = async (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذه الوجبة؟")) {
      await fetch(`/api/menu/${id}`, { method: 'DELETE' });
      fetchMenu();
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending_pricing': return 'جاري التسعير';
      case 'awaiting_payment': return 'بانتظار الدفع';
      case 'preparing': return 'جاري التجهيز';
      case 'on_the_way': return 'في الطريق';
      case 'five_mins': return 'على وصول (٥ دقايق)';
      case 'arrived': return 'وصل للموقع';
      case 'delivered': return 'تم التسليم';
      case 'cancelled': return 'ملغى';
      default: return status;
    }
  };

  const brandColorBg = "bg-lime-500 text-white";

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div dir="rtl" className="flex h-screen w-full bg-slate-50 font-sans relative overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[60] lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 right-0 z-[70] w-72 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 transform
        lg:relative lg:translate-x-0
        ${isMobileSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        <div className="p-6 flex justify-between items-center">
          <h1 className="text-xl font-black tracking-tight" style={{color: settings.brand_color || '#84cc16'}}>لوحة الإدارة</h1>
          <button onClick={() => setIsMobileSidebarOpen(false)} className="lg:hidden text-slate-400 p-2">
            <X className="w-6 h-6" />
          </button>
        </div>
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto pb-10">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? brandColorBg : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <BarChart3 className="w-5 h-5" /> الإحصائيات
          </button>
          <button 
            onClick={() => setActiveTab('restaurants')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'restaurants' ? brandColorBg : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <Store className="w-5 h-5" /> المطاعم
          </button>
          <button 
            disabled={loadingAction === 'categories'}
            onClick={() => setActiveTab('categories')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'categories' ? brandColorBg : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <Menu className="w-5 h-5" /> التصنيفات
          </button>
          <button 
            disabled={loadingAction === 'zones'}
            onClick={() => setActiveTab('zones')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'zones' ? brandColorBg : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <MapPin className="w-5 h-5" /> مناطق التوصيل
          </button>
          <button 
            onClick={() => setActiveTab('menu')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'menu' ? brandColorBg : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <BookOpen className="w-5 h-5" /> الوجبات
          </button>
          <button 
            onClick={() => setActiveTab('drivers')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'drivers' ? brandColorBg : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <Truck className="w-5 h-5" /> المناديب
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'orders' ? brandColorBg : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <ListChecks className="w-5 h-5" /> الطلبات
          </button>
          <button 
            onClick={() => setActiveTab('reports')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'reports' ? brandColorBg : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <Activity className="w-5 h-5" /> التقارير
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'settings' ? brandColorBg : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <Settings className="w-5 h-5" /> الإعدادات
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'users' ? brandColorBg : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <User className="w-5 h-5" /> المستخدمين
          </button>
          <button 
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'notifications' ? brandColorBg : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <div className="relative">
               <Bell className="w-5 h-5" />
               {notifications.length > 0 && <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-red-500 rounded-full animate-pulse border-2 border-slate-900 border-box"></span>}
            </div>
            الإشعارات
          </button>
        </nav>
        
        <div className="p-6 mt-auto">
          <button 
            onClick={(e) => {
              e.preventDefault();
              if(confirm('هل أنت متأكد من تسجيل الخروج من الإدارة؟')) {
                localStorage.clear();
                sessionStorage.clear();
                window.location.href = '/';
              }
            }}
            className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl bg-red-500/10 text-red-500 font-black hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-500/5 group"
          >
            <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> خروج
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header Bar */}
        <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 z-50">
           <button 
             onClick={() => setIsMobileSidebarOpen(true)}
             className="p-2 rounded-xl bg-slate-50 text-slate-900 border border-slate-100 flex items-center gap-2 font-black text-xs"
           >
             <Menu className="w-5 h-5 text-lime-600" /> القائمة
           </button>
           <h2 className="font-black text-slate-900 text-sm">
             لوحة التحكم
           </h2>
           <div className="flex items-center gap-4">
              <button className="relative p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-slate-900 transition-all border border-slate-100">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              </button>
              <div className="bg-lime-500/10 text-lime-600 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-lime-500/20">متصل الآن</div>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 lg:p-10">

        {activeTab === 'dashboard' && adminStats && (
          <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-700">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-3xl font-black text-slate-900 leading-tight">نظرة عامة على النظام</h2>
                <p className="text-slate-500 font-bold mt-1">تتبع الأداء والمبيعات والعمليات الجارية</p>
              </div>
              <div className="text-left">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">تاريخ اليوم</p>
                <p className="font-mono text-slate-900 font-black">{new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between group hover:shadow-xl transition-all">
                  <div className="flex justify-between items-start mb-4">
                     <div className="p-3 rounded-2xl bg-lime-50 text-lime-600 group-hover:scale-110 transition-transform"><DollarSign className="w-6 h-6" /></div>
                     <span className="text-[10px] font-black text-lime-600 bg-lime-50 px-2 py-1 rounded-full">+١٢٪</span>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">إجمالي الأرباح</p>
                    <p className="text-3xl font-black text-slate-900">{adminStats.summary.totalEarnings.toFixed(0)} <span className="text-sm">ج.م</span></p>
                  </div>
               </div>
               <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between group hover:shadow-xl transition-all">
                  <div className="flex justify-between items-start mb-4">
                     <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 group-hover:scale-110 transition-transform"><ListChecks className="w-6 h-6" /></div>
                     <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-full">{adminStats.summary.completedOrders} تم</span>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">إجمالي الطلبات</p>
                    <p className="text-3xl font-black text-slate-900">{adminStats.summary.totalOrders}</p>
                  </div>
               </div>
               <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between group hover:shadow-xl transition-all">
                  <div className="flex justify-between items-start mb-4">
                     <div className="p-3 rounded-2xl bg-orange-50 text-orange-600 group-hover:scale-110 transition-transform"><Activity className="w-6 h-6" /></div>
                     <div className="flex -space-x-2 rtl:space-x-reverse">
                        {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200"></div>)}
                     </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">طلبات نشطة</p>
                    <p className="text-3xl font-black text-slate-900">{adminStats.summary.ongoingOrders}</p>
                  </div>
               </div>
               <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between group hover:shadow-xl transition-all">
                  <div className="flex justify-between items-start mb-4">
                     <div className="p-3 rounded-2xl bg-purple-50 text-purple-600 group-hover:scale-110 transition-transform"><Truck className="w-6 h-6" /></div>
                     <span className="text-[10px] font-black text-purple-600 bg-purple-50 px-2 py-1 rounded-full">نشط الآن</span>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">مناديب أونلاين</p>
                    <p className="text-3xl font-black text-slate-900">{adminStats.summary.activeDrivers}</p>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="text-xl font-black text-slate-900">منحنى المبيعات الأسبوعي</h3>
                    <TrendingUp className="text-slate-300 w-6 h-6" />
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <LineChart data={adminStats.dailyStats}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff' }}
                            itemStyle={{ color: '#84cc16', fontWeight: 'bold' }}
                          />
                          <Line type="monotone" dataKey="earnings" stroke="#84cc16" strokeWidth={4} dot={{ r: 4, fill: '#84cc16' }} activeDot={{ r: 8 }} />
                       </LineChart>
                    </ResponsiveContainer>
                  </div>
               </div>

               <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col">
                  <h3 className="text-xl font-black text-slate-900 mb-6">حالة الطلبات</h3>
                  <div className="flex-1 flex flex-col justify-center gap-6">
                     {[
                       { label: 'مكتملة', count: adminStats.summary.completedOrders, color: 'bg-lime-500', total: adminStats.summary.totalOrders },
                       { label: 'جارية', count: adminStats.summary.ongoingOrders, color: 'bg-blue-500', total: adminStats.summary.totalOrders },
                       { label: 'ملغاة', count: adminStats.summary.cancelledOrders, color: 'bg-red-500', total: adminStats.summary.totalOrders },
                     ].map(stat => (
                       <div key={stat.label} className="space-y-2">
                         <div className="flex justify-between text-sm font-black text-slate-700">
                           <span>{stat.label}</span>
                           <span>{stat.count}</span>
                         </div>
                         <div className="w-full bg-slate-50 h-2.5 rounded-full overflow-hidden">
                           <div 
                            className={`h-full ${stat.color} transition-all duration-1000`} 
                            style={{ width: `${(stat.count / (stat.total || 1)) * 100}%` }} 
                           />
                         </div>
                       </div>
                     ))}
                  </div>
               </div>
            </div>
          </div>
        )}
        
        {activeTab === 'restaurants' && (
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-slate-900 font-black">إدارة المطاعم</h2>
              <button 
                onClick={() => {
                  setActiveTab('orders');
                  setOrderSearch('مخصوص');
                }}
                className="px-6 py-3 bg-orange-50 text-orange-600 rounded-2xl font-black text-sm hover:bg-orange-100 transition shadow-sm"
              >
                إدارة الطلبات المخصوصة
              </button>
            </div>
            
            {(editingRestaurant || true) && (
              <form onSubmit={editingRestaurant ? updateRestaurant : addRestaurant} className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 mb-10 grid grid-cols-2 gap-6 relative">
                {editingRestaurant && (
                  <button type="button" onClick={() => setEditingRestaurant(null)} className="absolute top-4 left-4 p-2 text-slate-400 hover:text-slate-600">
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
                <div className="col-span-1 space-y-2">
                  <label className="text-sm font-bold text-slate-700 mx-1">اسم المطعم</label>
                  <input name="name" defaultValue={editingRestaurant?.name} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none transition-all" />
                </div>
                <div className="col-span-1 space-y-2">
                  <label className="text-sm font-bold text-slate-700 mx-1">التصنيف</label>
                  <select name="category_id" defaultValue={editingRestaurant?.category_id} className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none transition-all appearance-none">
                    <option value="">بدون تصنيف</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2 md:col-span-1 space-y-2">
                  <label className="text-sm font-bold text-slate-700 mx-1">تكلفة التوصيل (ج.م)</label>
                  <input name="delivery_fee" defaultValue={editingRestaurant?.delivery_fee} type="number" step="0.01" required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none transition-all" />
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-bold text-slate-700 mx-1">وصف المطعم</label>
                  <input name="description" defaultValue={editingRestaurant?.description} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none transition-all" />
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-bold text-slate-700 mx-1">رابط صورة المطعم</label>
                  <input name="image_url" defaultValue={editingRestaurant?.image_url} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none transition-all" />
                </div>
                <button type="submit" className="col-span-2 py-4 rounded-2xl font-black text-white hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-lg shadow-lime-500/20" style={{backgroundColor: settings.brand_color || '#84cc16'}}>
                  {editingRestaurant ? <Edit2 className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
                  {editingRestaurant ? 'تحديث بيانات المطعم' : 'إضافة مطعم جديد'}
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 gap-4">
              {restaurants.map(item => (
                <div key={item.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex gap-6 items-center hover:shadow-md transition-shadow">
                  <img src={item.image_url} alt={item.name} className="w-24 h-24 object-cover rounded-2xl bg-slate-50 shadow-inner" />
                  <div className="flex-1">
                    <h3 className="font-black text-xl text-slate-900">{item.name}</h3>
                    <p className="text-slate-500 text-sm mt-1 leading-relaxed">{item.description}</p>
                    <div className="flex gap-4 mt-3">
                      <span className="bg-lime-50 text-lime-700 px-3 py-1 rounded-full text-sm font-bold">توصيل: {item.delivery_fee} ج.م</span>
                      <span className="bg-orange-50 text-orange-700 px-3 py-1 rounded-full text-sm font-bold">تقييم: {item.rating}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingRestaurant(item)} className="p-4 text-blue-500 hover:bg-blue-50 rounded-2xl transition-all">
                      <Edit2 className="w-6 h-6" />
                    </button>
                    <button onClick={() => deleteRestaurant(item.id)} className="p-4 text-red-500 hover:bg-red-50 rounded-2xl transition-all">
                      <Trash2 className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === ('categories' as any) && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 font-black">إدارة التصنيفات</h2>
            
            <form onSubmit={editingCategory ? updateCategory : addCategory} className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 mb-10 grid grid-cols-2 gap-6 relative">
              {editingCategory && (
                <button type="button" onClick={() => setEditingCategory(null)} className="absolute top-4 left-4 p-2 text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              )}
              <div className="col-span-1 space-y-2">
                <label className="text-sm font-bold text-slate-700 mx-1">اسم التصنيف</label>
                <input name="name" defaultValue={editingCategory?.name} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none" />
              </div>
              <div className="col-span-1 space-y-2">
                <label className="text-sm font-bold text-slate-700 mx-1">رابط الصورة</label>
                <input name="image_url" defaultValue={editingCategory?.image_url} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none" />
              </div>
              <button type="submit" className="col-span-2 py-4 rounded-2xl font-black text-white hover:opacity-90 transition-all shadow-lg" style={{backgroundColor: settings.brand_color || '#84cc16'}}>
                {editingCategory ? 'تحديث التصنيف' : 'إضافة تصنيف جديد'}
              </button>
            </form>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {categories.map(cat => (
                <div key={cat.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center text-center group hover:shadow-md transition-all">
                  <img src={cat.image_url} alt={cat.name} className="w-16 h-16 object-cover rounded-2xl mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="font-black text-lg text-slate-900">{cat.name}</h3>
                  <div className="flex gap-2 mt-4">
                    <button onClick={() => setEditingCategory(cat)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => deleteCategory(cat.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'zones' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 font-black">إدارة مناطق التوصيل</h2>
            
            <form onSubmit={editingZone ? updateZone : addZone} className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 mb-10 grid grid-cols-2 gap-6 relative">
              {editingZone && (
                <button type="button" onClick={() => setEditingZone(null)} className="absolute top-4 left-4 p-2 text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              )}
              <div className="col-span-1 space-y-2">
                <label className="text-sm font-bold text-slate-700 mx-1">اسم المنطقة</label>
                <input name="name" defaultValue={editingZone?.name} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none" />
              </div>
              <div className="col-span-1 space-y-2">
                <label className="text-sm font-bold text-slate-700 mx-1">سعر التوصيل (ج.م)</label>
                <input name="price" type="number" step="0.01" defaultValue={editingZone?.price} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none" />
              </div>
              <button type="submit" className="col-span-2 py-4 rounded-2xl font-black text-white hover:opacity-90 transition-all shadow-lg" style={{backgroundColor: settings.brand_color || '#84cc16'}}>
                {editingZone ? 'تحديث المنطقة' : 'إضافة منطقة جديدة'}
              </button>
            </form>

            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
              <table className="w-full text-right">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="p-6 font-black text-slate-600">المنطقة</th>
                    <th className="p-6 font-black text-slate-600">السعر</th>
                    <th className="p-6 font-black text-slate-600">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {zones.map(z => (
                    <tr key={z.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="p-6 font-bold text-slate-900">{z.name}</td>
                      <td className="p-6 font-bold text-lime-600">{z.price} ج.م</td>
                      <td className="p-6">
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => setEditingZone(z)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => deleteZone(z.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'menu' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 font-black">الوجبات والأطباق</h2>
            
            <div className="mb-8">
              <input 
                type="text" 
                placeholder="ابحث عن وجبة..." 
                value={menuSearch}
                onChange={e => setMenuSearch(e.target.value)}
                className="w-full p-4 bg-white border border-slate-200 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-lime-500"
              />
            </div>

            <form onSubmit={editingMenu ? updateMenuItem : addMenuItem} className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 mb-10 grid grid-cols-2 gap-6 relative">
              {editingMenu && (
                <button type="button" onClick={() => setEditingMenu(null)} className="absolute top-4 left-4 p-2 text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              )}
              <div className="col-span-1 space-y-2">
                <label className="text-sm font-bold text-slate-700 mx-1">اسم الوجبة</label>
                <input name="name" defaultValue={editingMenu?.name} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none" />
              </div>
              <div className="col-span-1 space-y-2">
                <label className="text-sm font-bold text-slate-700 mx-1">السعر (ج.م)</label>
                <input name="price" defaultValue={editingMenu?.price} type="number" step="0.01" required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none" />
              </div>
              <div className="col-span-1 space-y-2">
                <label className="text-sm font-bold text-slate-700 mx-1">المطعم التابع له</label>
                <select name="restaurant_id" defaultValue={editingMenu?.restaurant_id} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none appearance-none">
                  <option value="">-- اختر المطعم --</option>
                  {restaurants.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-1 space-y-2">
                <label className="text-sm font-bold text-slate-700 mx-1">التصنيف (مثلاً: بيتزا، شاورما)</label>
                <input name="category" defaultValue={editingMenu?.category || 'الوجبات الرئيسية'} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none" />
              </div>
              <div className="col-span-2 space-y-2">
                <label className="text-sm font-bold text-slate-700 mx-1">وصف الوجبة</label>
                <input name="description" defaultValue={editingMenu?.description} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none" />
              </div>
              <div className="col-span-2 space-y-2">
                <label className="text-sm font-bold text-slate-700 mx-1">رابط صورة الوجبة</label>
                <input name="image_url" defaultValue={editingMenu?.image_url} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none" />
              </div>
              <button type="submit" className="col-span-2 py-4 rounded-2xl font-black text-white hover:opacity-90 transition-all shadow-lg" style={{backgroundColor: settings.brand_color || '#84cc16'}}>
                {editingMenu ? 'تحديث بيانات الوجبة' : 'إضافة وجبة للمنيو'}
              </button>
            </form>

            <div className="space-y-12">
              {restaurants.map(restaurant => {
                const restaurantMenu = menuItems.filter(item => 
                  item.restaurant_id === restaurant.id && 
                  item.name.toLowerCase().includes(menuSearch.toLowerCase())
                );
                
                if (restaurantMenu.length === 0 && menuSearch) return null;
                
                // Group by category
                const categories = Array.from(new Set(restaurantMenu.map(m => m.category || 'عام')));

                return (
                  <div key={restaurant.id} className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
                    <div className="flex items-center gap-4 mb-6 pb-4 border-b border-slate-50">
                      <img src={restaurant.image_url} alt={restaurant.name} className="w-12 h-12 rounded-xl object-cover" />
                      <h3 className="text-2xl font-black text-slate-900">{restaurant.name}</h3>
                    </div>
                    
                    <div className="space-y-8">
                       {categories.map(cat => (
                         <div key={cat} className="space-y-4">
                            <h4 className="text-sm font-black text-lime-600 bg-lime-50 px-4 py-2 rounded-xl inline-block">{cat}</h4>
                            <div className="grid grid-cols-1 gap-4">
                               {restaurantMenu.filter(m => m.category === cat).map(item => (
                                 <div key={item.id} className="flex gap-4 items-center p-4 bg-slate-50/50 rounded-2xl hover:bg-slate-50 transition border border-transparent hover:border-slate-100">
                                   <img src={item.image_url} alt={item.name} className="w-20 h-20 object-cover rounded-xl shadow-sm" />
                                   <div className="flex-1">
                                      <div className="flex justify-between">
                                        <h5 className="font-bold text-slate-900">{item.name}</h5>
                                        <span className="font-black text-lime-600" style={{color: settings.brand_color}}>{item.price.toFixed(2)} ج.م</span>
                                      </div>
                                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{item.description}</p>
                                   </div>
                                   <div className="flex gap-2">
                                      <button onClick={() => setEditingMenu(item)} className="p-2 text-blue-500 hover:bg-blue-100 rounded-lg transition"><Edit2 className="w-4 h-4" /></button>
                                      <button onClick={() => deleteMenuItem(item.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
                                   </div>
                                 </div>
                               ))}
                            </div>
                         </div>
                       ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'drivers' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 font-black">متابعة المناديب</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {drivers.map(driver => (
                <div key={driver.id} className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 relative overflow-hidden transition-all hover:-translate-y-1">
                  <div className={`absolute top-0 right-0 w-32 h-32 opacity-5 rounded-bl-full ${driver.is_online ? 'bg-lime-500' : 'bg-slate-500'}`}></div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className={`p-4 rounded-2xl ${driver.is_online ? 'bg-lime-50 text-lime-600' : 'bg-slate-50 text-slate-400'}`}>
                        <Truck className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-slate-900">{driver.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                           <Activity className={`w-3 h-3 ${driver.is_online ? 'text-lime-500 animate-pulse' : 'text-slate-300'}`} />
                           <span className={`text-xs font-bold ${driver.is_online ? 'text-lime-600' : 'text-slate-400'}`}>
                             {driver.is_online ? 'متصل ومتاح' : 'غير متصل حالياً'}
                           </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl flex flex-col gap-2">
                    <p className="text-sm font-bold text-slate-500 flex justify-between">
                      <span>آخر تحديث:</span>
                      <span dir="ltr">{new Date(driver.last_updated).toLocaleTimeString('ar-EG')}</span>
                    </p>
                    <p className="text-sm font-bold text-slate-500 flex justify-between">
                      <span>الموقع:</span>
                      <span dir="ltr">{driver.lat?.toFixed(5)}, {driver.lng?.toFixed(5)}</span>
                    </p>
                  </div>
                </div>
              ))}
              {drivers.length === 0 && <p className="text-slate-500 text-center py-20 col-span-2">لا يوجد مناديب مسجلين.</p>}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="max-w-6xl mx-auto space-y-8 animate-in slide-in-from-bottom-5 duration-500">
            <div className="flex justify-between items-center">
               <h2 className="text-3xl font-black text-slate-900">إدارة الطلبات</h2>
               <div className="flex gap-2 bg-white p-1 rounded-2xl shadow-sm border border-slate-100">
                  {['all', 'preparing', 'on_the_way', 'delivered', 'cancelled'].map(s => (
                    <button 
                      key={s} 
                      onClick={() => setStatusFilter(s)}
                      className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${statusFilter === s ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-900'}`}
                    >
                      {s === 'all' ? 'الكل' : s === 'preparing' ? 'تحضير' : s === 'on_the_way' ? 'طريق' : s === 'delivered' ? 'مكتمل' : 'ملغى'}
                    </button>
                  ))}
               </div>
            </div>
            
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input 
                type="text" 
                placeholder="ابحث برقم الطلب، اسم العميل، المندوب..." 
                value={orderSearch}
                onChange={e => setOrderSearch(e.target.value)}
                className="w-full p-5 pr-14 bg-white border border-slate-200 rounded-[2rem] shadow-sm outline-none focus:ring-4 focus:ring-lime-500/10 focus:border-lime-500 transition-all font-bold"
              />
            </div>

            <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
               <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="p-6 font-black text-[10px] text-slate-400 uppercase tracking-widest">رقم الطلب</th>
                      <th className="p-6 font-black text-[10px] text-slate-400 uppercase tracking-widest">العميل</th>
                      <th className="p-6 font-black text-[10px] text-slate-400 uppercase tracking-widest">نوع الطلب</th>
                      <th className="p-6 font-black text-[10px] text-slate-400 uppercase tracking-widest">المندوب</th>
                      <th className="p-6 font-black text-[10px] text-slate-400 uppercase tracking-widest">الحالة</th>
                      <th className="p-6 font-black text-[10px] text-slate-400 uppercase tracking-widest">الإجمالي</th>
                      <th className="p-6 font-black text-[10px] text-slate-400 uppercase tracking-widest">التاريح</th>
                      <th className="p-6 font-black text-[10px] text-slate-400 uppercase tracking-widest">أدوات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allOrders
                     .filter(o => {
                       const matchesSearch = o.id.toString().includes(orderSearch) || 
                         o.customer_name?.toLowerCase().includes(orderSearch.toLowerCase()) ||
                         o.driver_name?.toLowerCase().includes(orderSearch.toLowerCase());
                       const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
                       return matchesSearch && matchesStatus;
                     })
                     .map(order => (
                       <React.Fragment key={order.id}>
                         <tr 
                           className={`group border-b border-slate-50 hover:bg-slate-50 transition-all cursor-pointer ${editingMenu === order.id ? 'bg-slate-50' : ''}`} 
                           onClick={() => setEditingMenu(editingMenu === order.id ? null : order.id)}
                         >
                           <td className="p-6 font-mono text-xs font-black text-slate-400 group-hover:text-slate-900 transition-colors">
                              <div className="flex items-center gap-3">
                                <span className={`w-2 h-2 rounded-full transition-all ${editingMenu === order.id ? 'scale-150 bg-lime-500 shadow-[0_0_8px_rgba(132,204,22,0.6)]' : 'bg-slate-200'}`}></span>
                                {order.id}
                              </div>
                           </td>
                           <td className="p-6">
                              <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-500">{order.customer_name?.charAt(0)}</div>
                                 <p className="font-black text-slate-700 text-sm">{order.customer_name}</p>
                              </div>
                           </td>
                           <td className="p-6">
                              <span className={`px-3 py-1 rounded-xl text-[9px] font-bold ${order.is_custom ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                                {order.is_custom ? 'مخصوص' : 'مطعم'}
                              </span>
                           </td>
                           <td className="p-6">
                             {order.driver_name ? (
                               <div className="flex items-center gap-2">
                                  <Truck className="w-3.5 h-3.5 text-slate-400" />
                                  <span className="text-xs font-bold text-slate-600">{order.driver_name}</span>
                               </div>
                             ) : (
                               <span className="text-[10px] font-bold text-slate-300 italic">بانتظار مندوب</span>
                             )}
                           </td>
                           <td className="p-6">
                             <div className="flex items-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${
                                  order.status === 'delivered' ? 'bg-green-500' : 
                                  order.status === 'cancelled' ? 'bg-red-500' :
                                  order.status === 'on_the_way' ? 'bg-blue-500 animate-pulse' : 'bg-orange-500'
                                }`}></div>
                                <span className="text-xs font-black text-slate-700">{getStatusText(order.status)}</span>
                             </div>
                           </td>
                           <td className="p-6 font-black text-slate-900">{order.total} <span className="text-[8px] text-slate-400 mr-0.5">ج.م</span></td>
                           <td className="p-6 text-[10px] text-slate-400 font-mono font-bold leading-tight">
                              {new Date(order.created_at).toLocaleDateString('ar-EG')}<br/>
                              {new Date(order.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                           </td>
                           <td className="p-6">
                             <div className="flex items-center gap-1">
                               <button 
                                 onClick={(e) => {
                                   e.stopPropagation();
                                   if(confirm('حذف هذا الطلب نهائياً؟')) {
                                     fetch(`/api/orders/${order.id}`, { method: 'DELETE' }).then(fetchOrders);
                                   }
                                 }}
                                 className="p-3 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                               >
                                 <Trash2 className="w-4 h-4" />
                               </button>
                               <ChevronRight className={`w-4 h-4 text-slate-300 transition-transform ${editingMenu === order.id ? 'rotate-90 text-slate-900' : ''}`} />
                             </div>
                           </td>
                         </tr>
                         {editingMenu === order.id && (
                           <tr className="bg-slate-50/50">
                             <td colSpan={8} className="p-6">
                                <div className="bg-white rounded-[2rem] p-8 shadow-inner border border-slate-100 animate-in slide-in-from-top-2 duration-300">
                                   <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                      <div className="lg:col-span-1 space-y-4">
                                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                           <Clock className="w-3.5 h-3.5" /> سجل الحالة والوقت
                                         </h4>
                                         <div className="space-y-3 relative pr-4">
                                            <div className="absolute top-0 bottom-0 right-1 w-px bg-slate-100"></div>
                                            {[
                                              { label: 'تم إنشاء الطلب', time: order.created_at, active: true },
                                              { label: 'آخر تحديث', time: order.updated_at || order.created_at, active: true },
                                              { label: 'حالة الطلب الحالية', time: getStatusText(order.status), active: true, isStatus: true },
                                            ].map((log, i) => (
                                              <div key={i} className="relative flex items-center gap-4">
                                                 <div className={`w-2.5 h-2.5 rounded-full z-10 border-2 border-white ${log.isStatus ? 'bg-lime-500 shadow-[0_0_8px_rgba(132,204,22,0.4)]' : 'bg-slate-300'}`}></div>
                                                 <div>
                                                    <p className="text-[10px] font-bold text-slate-400 leading-tight">{log.label}</p>
                                                    <p className="text-xs font-black text-slate-800 leading-tight mt-0.5">{log.isStatus ? log.time : new Date(log.time).toLocaleString('ar-EG')}</p>
                                                 </div>
                                              </div>
                                            ))}
                                         </div>
                                      </div>
                                      
                                      <div className="lg:col-span-1 space-y-4">
                                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                           <ListChecks className="w-3.5 h-3.5" /> تفاصيل المحتوى
                                         </h4>
                                         {order.is_custom ? (
                                           <div className="space-y-3">
                                             <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs font-bold text-slate-600 leading-relaxed shadow-inner overflow-auto max-h-[150px]">
                                               {order.custom_details}
                                             </div>
                                             {order.status === 'pending_pricing' && (
                                               <div className="flex gap-2 items-center">
                                                  <input 
                                                     type="number" 
                                                     placeholder="سعر الطلب (ج.م)" 
                                                     className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-black focus:ring-2 focus:ring-blue-500 outline-none"
                                                     id={`price-custom-${order.id}`}
                                                   />
                                                   <button 
                                                     className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg"
                                                     onClick={async () => {
                                                        const val = Math.max(0, parseFloat((document.getElementById(`price-custom-${order.id}`) as HTMLInputElement)?.value || "0"));
                                                        if(!val) return;
                                                        if(confirm('تأكيد السعر المرجعي لهذا الطلب؟')) {
                                                           const res = await fetch(`/api/orders/${order.id}/price`, {
                                                              method: 'POST',
                                                              headers: { 'Content-Type': 'application/json' },
                                                              body: JSON.stringify({ price: val })
                                                           });
                                                           if(res.ok) { fetchOrders(); }
                                                        }
                                                     }}
                                                   >تحديد السعر</button>
                                               </div>
                                             )}
                                           </div>
                                         ) : (
                                           <div className="space-y-2 max-h-[150px] overflow-auto pr-1">
                                             {order.items?.map((it: any, idx: number) => (
                                               <div key={idx} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                                                 <span className="text-[11px] font-black text-slate-700">{it.name} <span className="text-slate-400 ml-1">x{it.quantity}</span></span>
                                                 <span className="text-[11px] font-black text-slate-900">{it.price * it.quantity} ج.م</span>
                                               </div>
                                             ))}
                                           </div>
                                         )}
                                         <div className="pt-2 flex justify-between items-end">
                                            <p className="text-[10px] font-black text-slate-400 uppercase">الإجمالي النهائي</p>
                                            <p className="text-2xl font-black text-slate-900" style={{color: settings.brand_color}}>{order.total} <span className="text-xs">ج.م</span></p>
                                         </div>
                                      </div>

                                      <div className="lg:col-span-1 space-y-4">
                                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                           <MapPin className="w-3.5 h-3.5" /> الوجهة والتتبع
                                         </h4>
                                         <div className="bg-slate-900 p-4 rounded-2xl text-white space-y-2 shadow-2xl">
                                            <div className="flex items-start gap-2">
                                               <MapPin className="w-4 h-4 text-lime-400 shrink-0 mt-0.5" />
                                               <p className="text-xs leading-relaxed font-black opacity-90">{order.address}</p>
                                            </div>
                                            <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                                               <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                                               <p className="text-[10px] font-bold text-slate-400">إحداثيات الموقع: {order.lat?.toFixed(4)}, {order.lng?.toFixed(4)}</p>
                                            </div>
                                         </div>
                                         <button 
                                          onClick={() => alert('ميزة التتبع المتقدم قيد التطوير')}
                                          className="w-full py-3 bg-slate-100 text-slate-700 rounded-xl text-[10px] font-black flex items-center justify-center gap-2 hover:bg-slate-200 transition active:scale-95"
                                         >
                                            <Activity className="w-3.5 h-3.5" /> فتح تتبع GPS مباشر
                                         </button>
                                         {order.status !== 'delivered' && order.status !== 'cancelled' && (
                                             <button 
                                               onClick={async () => {
                                                 if(confirm('إلغاء الطلب نهائياً؟')) {
                                                     const res = await fetch(`/api/orders/${order.id}/cancel`, { 
                                                       method: 'POST', 
                                                       headers: { 'Content-Type': 'application/json' },
                                                       body: JSON.stringify({ force: true }) 
                                                     });
                                                     if(res.ok) { fetchOrders(); }
                                                 }
                                               }}
                                               className="w-full py-3 bg-red-50 text-red-600 rounded-xl text-[10px] font-black flex items-center justify-center gap-2 hover:bg-red-100 transition active:scale-95 mt-2"
                                             >
                                               إلغاء الطلب
                                             </button>
                                         )}
                                      </div>
                                   </div>
                                </div>
                             </td>
                           </tr>
                         )}
                       </React.Fragment>
                     ))}
                  </tbody>
               </table>
               {allOrders.length === 0 && <div className="p-20 text-center text-slate-400 font-bold">لا يوجد طلبات حالياً لمراجعتها</div>}
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 font-black">تقارير كفاءة المناديب</h2>
            
            <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-auto">
               <table className="w-full text-right min-w-[600px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="p-6 font-black text-xs text-slate-400 uppercase tracking-widest">اسم المندوب</th>
                      <th className="p-6 font-black text-xs text-slate-400 uppercase tracking-widest">إجمالي الطلبات</th>
                      <th className="p-6 font-black text-xs text-slate-400 uppercase tracking-widest">إجمالي الأرباح</th>
                      <th className="p-6 font-black text-xs text-slate-400 uppercase tracking-widest">المستوى</th>
                    </tr>
                  </thead>
                  <tbody>
                    {driverReports.map(report => (
                      <tr key={report.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                        <td className="p-6">
                           <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-lg font-black text-white shadow-xl">
                                {report.name.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">{report.name}</p>
                                <p className="text-[10px] text-slate-400 font-mono">#{report.id}</p>
                              </div>
                           </div>
                        </td>
                        <td className="p-6">
                           <span className="font-black text-slate-900">{report.total_deliveries}</span>
                           <span className="text-[10px] text-slate-400 mr-1 font-bold">رحلة</span>
                        </td>
                        <td className="p-6">
                           <span className="font-black text-lime-600" style={{color: settings.brand_color}}>{report.total_earnings} ج.م</span>
                        </td>
                        <td className="p-6">
                           <div className="flex items-center gap-3">
                              <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden min-w-[80px]">
                                 <div 
                                   className="h-full bg-lime-500 transition-all duration-1000" 
                                   style={{ width: `${Math.min((report.total_deliveries / 5) * 100, 100)}%`, backgroundColor: settings.brand_color }}
                                 />
                              </div>
                              <span className="text-[10px] font-black text-slate-400">LVL {Math.floor(report.total_deliveries / 5) + 1}</span>
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
               </table>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-bottom-5 duration-500">
            <h2 className="text-3xl font-black text-slate-900">إعدادات التطبيق</h2>
            <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-slate-100 space-y-8">
              <div className="space-y-6">
                <h3 className="text-xl font-black text-slate-800 pb-4 border-b border-slate-100 flex items-center gap-3">
                   <div className="w-8 h-8 rounded-xl bg-lime-50 text-lime-600 flex items-center justify-center"><Store className="w-4 h-4" /></div>
                   هوية المتجر
                </h3>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest px-1">اسم التطبيق / العلامة التجارية</label>
                    <input 
                      type="text" 
                      value={settings.brand_name || ''} 
                      onChange={(e) => setSettings({...settings, brand_name: e.target.value})}
                      className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-lime-500/10 focus:border-lime-500 transition-all font-bold outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest px-1">رابط الشعار (Logo URL)</label>
                    <input 
                      type="text" 
                      value={settings.brand_logo || ''} 
                      onChange={(e) => setSettings({...settings, brand_logo: e.target.value})}
                      className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-lime-500/10 focus:border-lime-500 transition-all font-bold outline-none"
                      placeholder="https://example.com/logo.png"
                      dir="ltr"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest px-1">لون العلامة التجارية</label>
                    <div className="flex gap-4">
                      <input 
                        type="color" 
                        value={settings.brand_color || '#84cc16'} 
                        onChange={(e) => setSettings({...settings, brand_color: e.target.value})}
                        className="w-16 h-16 rounded-2xl cursor-pointer border-4 border-white shadow-xl"
                      />
                      <input 
                        type="text" 
                        value={settings.brand_color || ''} 
                        onChange={(e) => setSettings({...settings, brand_color: e.target.value})}
                        className="flex-1 p-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-lime-500/10 focus:border-lime-500 transition-all font-mono font-bold outline-none"
                        dir="ltr"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6 pt-4">
                <h3 className="text-xl font-black text-slate-800 pb-4 border-b border-slate-100 flex items-center gap-3">
                   <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center"><Truck className="w-4 h-4" /></div>
                   إعدادات التوصيل
                </h3>
                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <label className="block text-xs font-black text-slate-400 uppercase tracking-widest px-1">نظام التسعير</label>
                      <select 
                        value={settings.delivery_fee_type || 'fixed'}
                        onChange={(e) => setSettings({...settings, delivery_fee_type: e.target.value})}
                        className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold outline-none appearance-none"
                      >
                         <option value="fixed">سعر ثابت للكل</option>
                         <option value="calculated">حسب المسافة / المكان</option>
                      </select>
                   </div>
                   <div className="space-y-2">
                      <label className="block text-xs font-black text-slate-400 uppercase tracking-widest px-1">تكلفة الشحن الافتراضية</label>
                      <input 
                         type="number" 
                         value={settings.delivery_fee || ''}
                         onChange={(e) => setSettings({...settings, delivery_fee: e.target.value})}
                         className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold outline-none"
                      />
                   </div>
                </div>
              </div>

              <div className="space-y-6 pt-4">
                <h3 className="text-xl font-black text-slate-800 pb-4 border-b border-slate-100 flex items-center gap-3">
                   <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><BookOpen className="w-4 h-4" /></div>
                   صور العروض (البانر)
                </h3>
                <div className="space-y-4 font-mono text-xs">
                  <div className="flex gap-4 items-center">
                     <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0"><img src={settings.banner_image_1} className="w-full h-full object-cover" /></div>
                     <div className="flex-1 space-y-2">
                       <input 
                          type="text" placeholder="رابط صورة البانر 1"
                          value={settings.banner_image_1 || ''} 
                          onChange={(e) => setSettings({...settings, banner_image_1: e.target.value})}
                          className="w-full p-4 bg-slate-50 border-none rounded-2xl outline-none" dir="ltr"
                        />
                       <input 
                          type="text" placeholder="رابط التوجه عند الضغط (Banner Link 1)"
                          value={settings.banner_link_1 || ''} 
                          onChange={(e) => setSettings({...settings, banner_link_1: e.target.value})}
                          className="w-full p-2 bg-slate-100 border-none rounded-xl outline-none text-[10px]" dir="ltr"
                        />
                     </div>
                  </div>
                  <div className="flex gap-4 items-center pt-4">
                     <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0"><img src={settings.banner_image_2} className="w-full h-full object-cover" /></div>
                     <div className="flex-1 space-y-2">
                       <input 
                          type="text" placeholder="رابط صورة البانر 2"
                          value={settings.banner_image_2 || ''} 
                          onChange={(e) => setSettings({...settings, banner_image_2: e.target.value})}
                          className="w-full p-4 bg-slate-50 border-none rounded-2xl outline-none" dir="ltr"
                        />
                       <input 
                          type="text" placeholder="رابط التوجه عند الضغط (Banner Link 2)"
                          value={settings.banner_link_2 || ''} 
                          onChange={(e) => setSettings({...settings, banner_link_2: e.target.value})}
                          className="w-full p-2 bg-slate-100 border-none rounded-xl outline-none text-[10px]" dir="ltr"
                        />
                     </div>
                  </div>
                  <div className="flex gap-4 items-center pt-4">
                     <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0"><img src={settings.banner_image_3} className="w-full h-full object-cover" /></div>
                     <div className="flex-1 space-y-2">
                       <input 
                          type="text" placeholder="رابط صورة البانر 3"
                          value={settings.banner_image_3 || ''} 
                          onChange={(e) => setSettings({...settings, banner_image_3: e.target.value})}
                          className="w-full p-4 bg-slate-50 border-none rounded-2xl outline-none" dir="ltr"
                        />
                       <input 
                          type="text" placeholder="رابط التوجه عند الضغط (Banner Link 3)"
                          value={settings.banner_link_3 || ''} 
                          onChange={(e) => setSettings({...settings, banner_link_3: e.target.value})}
                          className="w-full p-2 bg-slate-100 border-none rounded-xl outline-none text-[10px]" dir="ltr"
                        />
                     </div>
                  </div>
                  <div className="pt-6 border-t border-slate-100">
                     <label className="block text-xs font-black text-slate-400 uppercase mb-2">رقم الواتساب للدعم</label>
                     <input 
                        type="text" placeholder="مثال: 201020828230"
                        value={settings.whatsapp_number || ''} 
                        onChange={(e) => setSettings({...settings, whatsapp_number: e.target.value})}
                        className="w-full p-4 bg-slate-50 border-none rounded-2xl outline-none" dir="ltr"
                      />
                  </div>
                </div>
              </div>

              <button 
                onClick={() => saveSettings(settings)} 
                className="w-full py-5 rounded-3xl font-black text-white hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-lime-500/30"
                style={{backgroundColor: settings.brand_color || '#84cc16'}}
              >
                حفظ الإعدادات الجديدة
              </button>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 font-black">المستخدمين والأدوار</h2>
            <div className="space-y-4">
              {users.map(user => (
                <div key={user.id} className="bg-white rounded-3xl shadow-sm p-6 border border-slate-100 flex items-center gap-6">
                  <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-xl font-black text-slate-400">
                    {user.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="font-black text-slate-900">{user.name}</p>
                    <p className="text-sm text-slate-500 font-mono">{user.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => deleteUser(user.id)}
                      className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                      title="حذف المستخدم"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <select 
                      value={user.role} 
                      onChange={(e) => updateUserRole(user.id, e.target.value)}
                      className="bg-slate-50 border-none rounded-xl text-xs font-black p-3 outline-none"
                    >
                      <option value="client">عميل</option>
                      <option value="driver">مندوب</option>
                      <option value="admin">مدير</option>
                    </select>
                    <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      user.role === 'admin' ? 'bg-slate-900 text-white' : 
                      user.role === 'driver' ? 'bg-lime-500 text-white' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {user.role}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="max-w-4xl mx-auto">
             <h2 className="text-3xl font-bold text-slate-900 mb-8 font-black">الإشعارات</h2>
             <NotificationPanel notifications={notifications} />
          </div>
        )}
      </div>
    </div>
  </div>
  );
}
