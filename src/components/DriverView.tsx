import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Order, OrderStatus } from '../types';
import { Bell, Power, PowerOff, Navigation, User, Activity, LogOut } from 'lucide-react';

export function DriverView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [driverLocation, setDriverLocation] = useState<{lat: number, lng: number} | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [notifications, setNotifications] = useState<{id: number, message: string}[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [stats, setStats] = useState<any>(null);
  const [driverData, setDriverData] = useState<any>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [courierTab, setCourierTab] = useState<'available' | 'current' | 'history' | 'profile'>('available');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const prevOrdersCount = useRef(0);
  const navigate = useNavigate();

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    if (confirm('تسجيل خروج من المندوب؟')) {
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = '/';
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        const mappedOrders = data.map((d: any) => ({
          id: d.id,
          customerName: d.customer_name,
          address: d.address,
          location: { lat: d.lat, lng: d.lng },
          status: d.status,
          isCustom: d.is_custom === 1,
          isAccepted: d.is_accepted === 1,
          customDetails: d.custom_details,
          total: d.total,
          created_at: d.created_at,
          assignedDriverId: d.assigned_driver_id,
          items: d.items,
          driver_name: d.driver_name
        }));
        
        setOrders(mappedOrders);

        if (isOnline && mappedOrders.length > prevOrdersCount.current) {
          const newAvailable = mappedOrders.filter((o: any) => !o.assignedDriverId && (o.status === 'preparing' || o.status === 'pending_pricing'));
          if (newAvailable.length > 0) {
            addNotification("هناك طلب جديد متاح للمندوبين!");
          }
        }
        prevOrdersCount.current = mappedOrders.length;
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchDriverStatus = async () => {
    try {
      const res = await fetch('/api/drivers/driver-1');
      if (res.ok) {
        const data = await res.json();
        if (data) {
          setDriverData(data);
          setIsOnline(data.is_online === 1);
          if (data.lat && data.lng) {
            setDriverLocation({ lat: data.lat, lng: data.lng });
          }
        }
      }
    } catch(e) {}
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if(res.ok) setSettings(await res.json());
    } catch(e) {}
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/drivers/driver-1/stats');
      if (res.ok) setStats(await res.json());
    } catch(e) {}
  };

  const toggleAvailability = async () => {
    const newStatus = !isOnline;
    await fetch('/api/drivers/driver-1/status', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_online: newStatus })
    });
    setIsOnline(newStatus);
    addNotification(newStatus ? "أنت الآن متصل وتستقبل الطلبات" : "أنت الآن غير متصل");
  };

  const optimizeRoutes = () => {
    if (!driverLocation || orders.length === 0) return;
    if (!confirm('هل تريد إعادة ترتيب الطلبات الجارية حسب الأقرب لموقعك الحالي؟')) return;
    
    const sortedOrders = [...orders].sort((a, b) => {
      const distA = Math.pow(a.location.lat - driverLocation.lat, 2) + Math.pow(a.location.lng - driverLocation.lng, 2);
      const distB = Math.pow(b.location.lat - driverLocation.lat, 2) + Math.pow(b.location.lng - driverLocation.lng, 2);
      return distA - distB;
    });
    
    setOrders(sortedOrders);
    addNotification("تم ترتيب الطلبات حسب الأقرب لموقعك");
  };

  const addNotification = (message: string) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message }]);
    try { new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3').play().catch(() => {}); } catch(e) {}
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(prev => {
          const bNotifs = data.map((n: any) => ({ id: n.id, message: n.message }));
          const existingMessages = new Set(prev.map(p => p.message));
          const newOnes = bNotifs.filter((bn: any) => !existingMessages.has(bn.message)).slice(0, 3);
          if (newOnes.length > 0) {
             try { new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3').play().catch(() => {}); } catch(e) {}
             setTimeout(() => {
                setNotifications(current => current.filter(n => !newOnes.find((no: any) => no.id === n.id)));
             }, 8000);
          }
          return [...prev, ...newOnes];
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchDriverStatus();
    fetchOrders();
    fetchSettings();
    fetchStats();
    fetchNotifications();
    const pollId = setInterval(() => {
      fetchOrders();
      fetchStats();
      fetchNotifications();
    }, 5000);
    return () => clearInterval(pollId);
  }, [isOnline]);

  const startWatchingLocation = () => {
    setLocationError(null);
    return navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setDriverLocation({ lat: latitude, lng: longitude });
        
        fetch('/api/drivers/driver-1/location', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lat: latitude, lng: longitude })
        }).catch(() => {});
      },
      (error) => {
        console.error("GPS Error:", error);
        if (error.code === 1) {
          setLocationError("تم رفض الوصول للموقع. يرجى تفعيل الموقع للتطبيق لتتمكن من العمل.");
        } else {
          setLocationError("عذراً، تعذر الحصول على موقعك الحالي. تأكد من تشغيل الـ GPS.");
        }
      },
      { enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    if (!isOnline) {
      setLocationError(null);
      return;
    }
    const watchId = startWatchingLocation();
    return () => navigator.geolocation.clearWatch(watchId);
  }, [isOnline]);

  const filteredOrders = orders.filter(o => {
    if (courierTab === 'available') return !o.assignedDriverId;
    if (courierTab === 'current') return o.assignedDriverId === 'driver-1' && o.status !== 'delivered' && o.status !== 'cancelled';
    if (courierTab === 'history') return o.assignedDriverId === 'driver-1' && (o.status === 'delivered' || o.status === 'cancelled');
    return false;
  });

  const handleUpdateStatus = async (id: string, newStatus: OrderStatus) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    fetchOrders();
    addNotification(`تم تحديث حالة الطلب إلى: ${newStatus}`);

    if (newStatus === 'five_mins') {
      const utterance = new SpeechSynthesisUtterance('أنت على بعد خمسة دقائق من موقع العميل');
      utterance.lang = 'ar-SA';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleAcceptOrder = async (id: string) => {
    await fetch(`/api/orders/${id}/accept`, {
      method: 'PUT'
    });
    fetchOrders();
    addNotification("تم قبول الطلب، بالتوفيق في الرحلة!");
  };

  const handleSetPrice = async (id: string, price: number) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'awaiting_payment', total: price })
    });
    fetchOrders();
    addNotification("تم إرسال عرض السعر للعميل وفي انتظار الدفع");
  };

  const handleDeleteOrder = async (id: string) => {
    if (!confirm('هل تأكد من إلغاء هذا الطلب نهائياً؟')) return;
    try {
      const res = await fetch(`/api/orders/${id}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ force: true })
      });
      if (res.ok) {
        fetchOrders();
        addNotification("تم إلغاء الطلب بنجاح");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 font-sans relative" dir="rtl">
      {/* Offline Overlay */}
      {!isOnline && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-500">
           <div className="bg-white p-10 rounded-[3rem] shadow-2xl flex flex-col items-center text-center max-w-sm space-y-6">
              <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center text-slate-300">
                 <PowerOff className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900 mb-2">أنت أوف لاين</h2>
                <p className="text-slate-500 font-bold leading-relaxed">قم بتفعيل مودة الاتصال لتبدأ في استقبال طلبات العملاء وتتبع أرباحك اليومية</p>
              </div>
              <button 
                onClick={toggleAvailability}
                className="w-full py-5 bg-lime-500 text-white rounded-[2rem] font-black shadow-xl shadow-lime-500/30 hover:scale-105 active:scale-95 transition-all"
              >
                تفعيل مودة الاتصال
              </button>
              <button onClick={handleLogout} className="text-red-500 font-black text-xs uppercase tracking-widest hover:underline">تسجيل الخروج</button>
           </div>
        </div>
      )}

      {/* Notifications Portal */}
      <div className="fixed top-20 md:top-4 right-4 z-[100] space-y-2 max-w-sm pointer-events-none">
        {notifications.map(n => (
          <div key={n.id} className="bg-slate-900/90 backdrop-blur-xl text-white px-6 py-4 rounded-3xl shadow-2xl flex items-center gap-3 animate-bounce-in pointer-events-auto border border-white/10">
            <Bell className="w-5 h-5 shrink-0" style={{ color: settings.brand_color || '#84cc16' }} />
            <p className="text-sm font-black">{n.message}</p>
          </div>
        ))}
      </div>

      <div className="flex-1 flex flex-col md:flex-row relative">
        {/* Main Content Area (Dashboard Replacement for Map) */}
        <div className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-10 pt-20 md:pt-10">
          <div className="max-w-4xl mx-auto space-y-8">
            
            {/* Top Bar for Dashboard */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center text-white shadow-2xl">
                  <User className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-slate-900">أهلاً، {driverData?.name || 'المندوب'}</h1>
                  <p className="text-slate-500 font-bold">لديك {filteredOrders.length} طلبات في هذا القسم</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                 <button 
                  onClick={toggleAvailability}
                  className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-black transition-all shadow-xl ${isOnline ? 'bg-lime-500 text-white shadow-lime-500/20' : 'bg-slate-200 text-slate-500'}`}
                 >
                   {isOnline ? <Power className="w-5 h-5" /> : <PowerOff className="w-5 h-5" />}
                   <span>{isOnline ? 'أنت متصل الآن' : 'أنت أوف لاين'}</span>
                 </button>
                 
                 <button 
                  onClick={handleLogout}
                  className="p-4 bg-white text-slate-400 hover:text-red-500 rounded-2xl shadow-lg border border-slate-100 transition-all active:scale-95"
                  title="تسجيل الخروج"
                 >
                   <LogOut className="w-6 h-6" />
                 </button>
              </div>
            </div>

            {courierTab === 'profile' ? (
              <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 max-w-2xl mx-auto mt-10">
                <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center justify-between">
                  تعديل الملف الشخصي
                  <User className="w-8 h-8 text-blue-500" />
                </h2>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  await fetch('/api/drivers/driver-1/profile', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                       name: fd.get('name'),
                       phone: fd.get('phone'),
                       vehicle: fd.get('vehicle'),
                       is_online: isOnline
                    })
                  });
                  addNotification('تم تحديث الملف الشخصي بنجاح');
                  fetchDriverStatus();
                }} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 mx-1">الاسم بالكامل</label>
                    <input name="name" defaultValue={driverData?.name} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none" placeholder="مثال: أحمد محمد" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 mx-1">رقم الهاتف للتواصل</label>
                    <input name="phone" defaultValue={driverData?.phone} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none" placeholder="01234567890" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 mx-1">نوع السيارة / الدراجة النارية</label>
                    <input name="vehicle" defaultValue={driverData?.vehicle} required className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-lime-500 outline-none" placeholder="مثال: فيسبا 2020، تويوتا يارس..." />
                  </div>
                  <button type="submit" className="w-full py-4 rounded-2xl font-black text-white shadow-lg active:scale-95 transition-all bg-blue-600 hover:bg-blue-700 mt-4">
                    حفظ التعديلات
                  </button>
                </form>
              </div>
            ) : (
              <>
                {/* Stats Overview */}
                {stats && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">إجمالي الأرباح</p>
                      <p className="text-2xl font-black text-slate-900">{stats.total_earnings || 0} <span className="text-xs font-bold text-slate-400">ج.م</span></p>
                    </div>
                    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">طلبات مكتملة</p>
                      <p className="text-2xl font-black text-slate-900">{stats.total_deliveries || 0} <span className="text-xs font-bold text-slate-400">طلب</span></p>
                    </div>
                    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-md transition-shadow hidden md:block">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">حالة الاتصال</p>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-lime-500 animate-pulse' : 'bg-slate-300'}`}></div>
                        <p className={`font-black ${isOnline ? 'text-lime-600' : 'text-slate-400'}`}>{isOnline ? 'متصل وجاهز' : 'غير متاح حالياً'}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Quick Actions */}
                {isOnline && orders.filter(o => o.status !== 'delivered').length > 1 && (
                  <div className="bg-blue-600 p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-6 text-white shadow-2xl shadow-blue-600/20">
                    <div className="space-y-1">
                      <h3 className="text-lg font-black">تحسين خط السير</h3>
                      <p className="text-blue-100 text-sm">يمكنك ترتيب الطلبات بناءً على موقعك الحالي</p>
                    </div>
                    <button 
                      onClick={optimizeRoutes}
                      className="bg-white text-blue-600 px-8 py-4 rounded-2xl font-black shadow-xl hover:bg-blue-50 transition active:scale-95 flex items-center gap-2"
                    >
                      <Navigation className="w-5 h-5" /> رتب المسار الآن
                    </button>
                  </div>
                )}

                {/* Inactive Mode Message */}
                {!isOnline && (
                  <div className="bg-slate-200/50 rounded-[2.5rem] p-10 text-center border-2 border-dashed border-slate-200">
                    <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-4">
                       <PowerOff className="w-10 h-10" />
                    </div>
                    <h3 className="text-xl font-black text-slate-900 mb-2">أنت الآن في وضع الأوف لاين</h3>
                    <p className="text-slate-500 font-bold max-w-xs mx-auto">لن تظهر لك الطلبات المتاحة ولن يستطيع العملاء تتبع موقعك حتى تصبح أون لاين</p>
                    <button 
                      onClick={toggleAvailability}
                      className="mt-6 px-10 py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl hover:bg-black transition active:scale-95"
                    >
                      ابدأ العمل الآن
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Location Error Overlay */}
            {locationError && isOnline && (
              <div className="bg-red-50 border border-red-100 p-8 rounded-[2.5rem] text-center space-y-4">
                <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center text-red-500 mx-auto">
                  <Navigation className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-slate-900">مشكلة في الموقع</h3>
                  <p className="text-sm text-slate-500 font-bold leading-relaxed">{locationError}</p>
                </div>
                <button 
                  onClick={startWatchingLocation}
                  className="px-10 py-4 bg-red-500 text-white rounded-2xl font-black shadow-xl active:scale-95 transition"
                >
                  إعادة محاولة الاتصال
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Orders Column */}
        <div className={`
          fixed md:relative inset-y-0 right-0 z-[70] w-full md:w-96 transition-transform duration-300 transform
          ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
        `}>
          <Sidebar 
            orders={filteredOrders}
            courierMode={true}
            activeCourierTab={courierTab}
            onSetCourierTab={setCourierTab}
            selectedOrderId={selectedOrderId} 
            onSelectOrder={(id) => { setSelectedOrderId(id); if(window.innerWidth < 768) setIsSidebarOpen(false); }}
            onUpdateStatus={handleUpdateStatus}
            onSetPrice={handleSetPrice}
            onDeleteOrder={handleDeleteOrder}
            onAcceptOrder={handleAcceptOrder}
            driverStats={stats}
          />
        </div>
      </div>

      {/* Mobile Stats Toggle */}
      <button 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="md:hidden fixed bottom-6 right-6 z-[80] w-14 h-14 rounded-2xl bg-slate-900 text-white shadow-2xl flex items-center justify-center active:scale-95 transition-all border border-white/20"
      >
        <Activity className={`w-6 h-6 transition-transform duration-500 ${isSidebarOpen ? 'rotate-180' : ''}`} />
      </button>

      <style>{`
        @keyframes bounce-in {
          0% { transform: translateX(100%) scale(0.9); opacity: 0; }
          70% { transform: translateX(-10px) scale(1.05); opacity: 1; }
          100% { transform: translateX(0) scale(1); opacity: 1; }
        }
        .animate-bounce-in {
          animation: bounce-in 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
      `}</style>
    </div>
  );
}
