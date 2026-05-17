import { Order, OrderStatus } from '../types';
import { Package, MapPin, CheckCircle, Navigation, Clock, Activity, Edit2, Trash2, MessageSquare, Send, ChevronDown, X, User } from 'lucide-react';
import { useState, useEffect } from 'react';

interface SidebarProps {
  orders: Order[];
  selectedOrderId: string | null;
  onSelectOrder: (id: string) => void;
  onUpdateStatus: (id: string, newStatus: OrderStatus) => void;
  onSetPrice: (id: string, price: number) => void;
  onDeleteOrder?: (id: string) => void;
  onAcceptOrder?: (id: string) => void;
  courierMode?: boolean;
  activeCourierTab?: 'available' | 'current' | 'history' | 'profile';
  setCourierTab?: (tab: 'available' | 'current' | 'history' | 'profile') => void;
  onSetCourierTab?: (tab: 'available' | 'current' | 'history' | 'profile') => void;
  driverStats?: { total_earnings: number, total_deliveries: number };
}

export function Sidebar({ 
  orders, 
  selectedOrderId, 
  onSelectOrder, 
  onUpdateStatus, 
  onSetPrice, 
  onDeleteOrder, 
  onAcceptOrder,
  courierMode,
  activeCourierTab,
  onSetCourierTab,
  driverStats
}: SidebarProps) {
  const [ pricingInputs, setPricingInputs] = useState<{[key:string]: string}>({});
  const [ deliveryPricing, setDeliveryPricing] = useState<{[key:string]: string}>({});
  const [settings, setSettings] = useState<any>({});
  const [itemPricing, setItemPricing] = useState<{[key:string]: {[itemKey:string]: string}}>({});
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<any[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const fetchChatHistory = (orderId: string) => {
    fetch(`/api/messages/${orderId}`).then(r => r.json()).then(setChatHistory).catch(() => {});
  };

  useEffect(() => {
    if (isChatOpen && selectedOrderId) {
      fetchChatHistory(selectedOrderId);
      const poll = setInterval(() => fetchChatHistory(selectedOrderId), 3000);
      return () => clearInterval(poll);
    }
  }, [isChatOpen, selectedOrderId]);

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(setSettings).catch(() => {});
  }, []);

  const brandColor = settings.brand_color || '#84cc16';

  const handleSendMessage = async (orderId: string) => {
    if (!chatMessage.trim()) return;
    const text = chatMessage;
    setChatMessage('');
    
    await fetch(`/api/messages/${orderId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender: 'driver', text })
    });
    fetchChatHistory(orderId);
  };

  const handleItemPriceChange = (orderId: string, storeIdx: number, itemIdx: number, price: string) => {
    setItemPricing(prev => ({
      ...prev,
      [orderId]: {
        ...(prev[orderId] || {}),
        [`${storeIdx}-${itemIdx}`]: price
      }
    }));
  };

  const submitFlexiblePrice = (order: Order) => {
    const prices = itemPricing[order.id] || {};
    const itemsTotal = Object.values(prices).reduce((sum: number, p: any) => sum + (parseFloat(p as string) || 0), 0) as number;
    const deliveryP = parseFloat(deliveryPricing[order.id] || "0");
    const zonePrice = deliveryP > 0 ? deliveryP : ((order as any).zone_price || 0);
    const regularItemsTotal = (order as any).items ? (order as any).items.reduce((sum: number, it: any) => sum + (it.price * it.quantity), 0) : 0;
    
    const finalTotal = itemsTotal + regularItemsTotal + zonePrice;
    
    if (finalTotal > 0) {
      onSetPrice(order.id, finalTotal);
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'pending_pricing': return 'bg-gray-100 text-gray-800';
      case 'awaiting_payment': return 'bg-yellow-100 text-yellow-800';
      case 'preparing': return 'bg-orange-100 text-orange-800';
      case 'on_the_way': return 'bg-blue-100 text-blue-800';
      case 'five_mins': return 'bg-purple-100 text-purple-800';
      case 'arrived': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusText = (status: OrderStatus) => {
    switch (status) {
      case 'pending_pricing': return 'تحديد السعر';
      case 'awaiting_payment': return 'انتظار التأكيد';
      case 'preparing': return 'بيجهز';
      case 'on_the_way': return 'في الطريق';
      case 'five_mins': return '٥ دقايق';
      case 'arrived': return 'وصلت';
      case 'delivered': return 'تم التسليم';
      default: return status;
    }
  };

  const getRelativeTime = (dateString?: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString.replace(' ', 'T') + 'Z');
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) return 'الآن';
      if (diffMins === 1) return 'منذ دقيقة';
      if (diffMins === 2) return 'منذ دقيقتين';
      if (diffMins <= 10) return `منذ ${diffMins} دقائق`;
      if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
      if (diffHours === 1) return 'منذ ساعة';
      if (diffHours === 2) return 'منذ ساعتين';
      if (diffHours <= 10) return `منذ ${diffHours} ساعات`;
      if (diffHours < 24) return `منذ ${diffHours} ساعة`;
      if (diffDays === 1) return 'منذ يوم';
      if (diffDays === 2) return 'منذ يومين';
      return `منذ ${diffDays} يوم`;
    } catch (e) {
      return '';
    }
  };

  const getOrderStatusProgress = (status: OrderStatus) => {
    switch (status) {
      case 'pending_pricing': return 10;
      case 'awaiting_payment': return 25;
      case 'preparing': return 40;
      case 'on_the_way': return 60;
      case 'five_mins': return 80;
      case 'arrived': return 90;
      case 'delivered': return 100;
      default: return 0;
    }
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="fixed bottom-6 left-6 z-[60] bg-slate-900 text-white p-4 rounded-full shadow-2xl md:hidden"
      >
        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Package className="w-6 h-6" />}
      </button>

      <div 
        dir="rtl" 
        className={`fixed inset-y-0 left-0 z-50 w-full md:w-96 bg-white shadow-xl flex flex-col h-full overflow-hidden border-l border-slate-200 transition-transform duration-300 transform md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}`}
      >
        <div className="p-6 bg-slate-900 text-white pb-0">
          <div className="flex justify-between items-center mb-1">
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <Navigation className="w-5 h-5 text-blue-400" />
              شاشة المندوب
            </h1>
            <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>
          {driverStats && (
            <div className="flex items-center gap-4 mt-3 bg-slate-800 p-3 rounded-xl border border-slate-700">
              <div className="flex-1">
                <p className="text-[10px] text-slate-400 font-bold mb-0.5">أرباح اليوم</p>
                <p className="text-sm font-black text-lime-400">{driverStats.total_earnings} ج.م</p>
              </div>
              <div className="w-px h-8 bg-slate-700"></div>
              <div className="flex-1">
                <p className="text-[10px] text-slate-400 font-bold mb-0.5">توصيلات اليوم</p>
                <p className="text-sm font-black text-white">{driverStats.total_deliveries} رحلة</p>
              </div>
            </div>
          )}
          
          <div className="flex bg-slate-800 rounded-t-xl overflow-hidden mt-6">
            {courierMode ? (
              <>
                <button 
                  onClick={() => onSetCourierTab?.('available')}
                  className={`flex-1 py-3 text-[10px] font-black transition-colors ${activeCourierTab === 'available' ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
                  style={activeCourierTab === 'available' ? { borderTop: `3px solid ${brandColor}` } : {}}
                >
                  متاحة
                </button>
                <button 
                  onClick={() => onSetCourierTab?.('current')}
                  className={`flex-1 py-3 text-[10px] font-black transition-colors ${activeCourierTab === 'current' ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
                  style={activeCourierTab === 'current' ? { borderTop: `3px solid ${brandColor}` } : {}}
                >
                  حالية
                </button>
                <button 
                  onClick={() => onSetCourierTab?.('history')}
                  className={`flex-1 py-3 text-[10px] font-black transition-colors ${activeCourierTab === 'history' ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
                  style={activeCourierTab === 'history' ? { borderTop: `3px solid ${brandColor}` } : {}}
                >
                  سجل
                </button>
                <button 
                  onClick={() => onSetCourierTab?.('profile')}
                  className={`flex-1 py-3 text-[10px] font-black transition-colors ${activeCourierTab === 'profile' ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
                  style={activeCourierTab === 'profile' ? { borderTop: `3px solid ${brandColor}` } : {}}
                >
                  حسابي
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={() => {}} // Placeholder for future use if needed non-courier
                  className="flex-1 py-3 text-sm font-bold bg-white text-slate-900"
                  style={{ borderTop: `3px solid ${brandColor}` }}
                >
                  الطلبات
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 relative">
          {orders.length === 0 && <p className="text-center text-slate-500 mt-10">لا توجد طلبات هنا</p>}
          
          {orders.map((order) => {
            const isSelected = order.id === selectedOrderId;
            const messages = chatHistory[order.id] || [];
            
            return (
              <div 
                key={order.id}
                onClick={() => { onSelectOrder(order.id); setIsChatOpen(false); if(window.innerWidth < 768) setIsMobileMenuOpen(false); }}
                className={`p-4 rounded-xl border transition-all cursor-pointer shadow-sm relative
                  ${isSelected ? 'bg-white ring-2 ring-blue-500/10' : 'border-slate-200 bg-white hover:border-slate-300'}
                `}
                style={isSelected ? { borderRight: `4px solid ${brandColor}` } : {}}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="text-xs font-mono bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded leading-none mr-1">{order.id}</span>
                    <span className="font-bold text-slate-900 line-clamp-1 mt-1">{order.customerName}</span>
                  </div>
                  <span className={`text-[10px] px-2 py-1 rounded-full font-bold whitespace-nowrap ${getStatusColor(order.status)}`}>
                    {getStatusText(order.status)}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1 bg-slate-100 rounded-full mb-3 overflow-hidden">
                  <div 
                    className="h-full transition-all duration-500 rounded-full" 
                    style={{ 
                      width: `${getOrderStatusProgress(order.status)}%`,
                      backgroundColor: brandColor 
                    }} 
                  />
                </div>

                {order.created_at && (
                  <div className="flex items-center gap-1.5 text-slate-400 text-xs mt-[-6px] mb-3">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{getRelativeTime(order.created_at)}</span>
                  </div>
                )}

                {isSelected && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    {!order.isCustom && (order as any).items && (order as any).items.length > 0 && (
                      <div className="mb-3 bg-blue-50/50 rounded-xl p-3 border border-blue-100/50">
                         <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2 px-1">تفاصيل الفاتورة</p>
                         <div className="space-y-2">
                            {(order as any).items.map((item: any, idx: number) => (
                              <div key={idx} className="flex justify-between text-xs text-slate-600">
                                <span>{item.name} <span className="text-slate-400 font-mono">x{item.quantity}</span></span>
                                <span className="font-bold">{item.price * item.quantity} ج.م</span>
                              </div>
                            ))}
                         </div>
                      </div>
                    )}

                    {order.isCustom && (
                       <div className="mb-3 text-xs bg-slate-100 text-slate-700 p-3 rounded-xl border border-slate-200 divide-y divide-slate-200/50">
                         {(() => {
                           try {
                              const stores = JSON.parse(order.customDetails || '[]');
                              return stores.map((store: any, sIdx: number) => (
                                <div key={sIdx} className="py-2 first:pt-0 last:pb-0">
                                  <strong className="block text-lime-700 mb-1">{store.storeName}</strong>
                                  <ul className="list-disc list-inside space-y-0.5 text-[10px] text-slate-500">
                                    {store.items.map((it: string, iIdx: number) => <li key={iIdx}>{it}</li>)}
                                  </ul>
                                </div>
                              ));
                           } catch(e) { return order.customDetails; }
                         })()}
                       </div>
                    )}
                    
                    <div className="flex items-start gap-2 text-slate-500 text-xs mb-4">
                      <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                      <span className="leading-relaxed">{order.address}</span>
                    </div>

                    <div className="flex justify-between items-center font-bold text-sm mb-4">
                        <div className="flex flex-col">
                           <span>الإجمالي:</span>
                           {(order as any).zone_name && <span className="text-[9px] text-slate-400">التوصيل لـ {(order as any).zone_name}</span>}
                        </div>
                        <span className="text-blue-600">{order.total ? `${order.total} ج.م` : 'لم يحدد'}</span>
                    </div>

                    {/* Chat and Action Buttons */}
                    <div className="flex flex-col gap-3">
                      {!order.isAccepted ? (
                        <button 
                          onClick={(e) => { e.stopPropagation(); onAcceptOrder?.(order.id); }}
                          className="w-full py-4 bg-lime-500 text-white rounded-2xl font-black text-sm shadow-lg shadow-lime-500/20 flex items-center justify-center gap-2 hover:bg-lime-600 transition-active active:scale-95"
                        >
                          <CheckCircle className="w-5 h-5" /> قبول هذا الطلب
                        </button>
                      ) : (
                        <>
                          {/* One Button Status Optimization */}
                          <div className="space-y-3">
                             {order.status !== 'delivered' && (
                               <button 
                                 onClick={(e) => {
                                   e.stopPropagation();
                                   const flow: OrderStatus[] = ['preparing', 'on_the_way', 'five_mins', 'arrived', 'delivered'];
                                   const currentIndex = flow.indexOf(order.status as OrderStatus);
                                   const nextStatus = flow[currentIndex + 1] || 'delivered';
                                   
                                   if (nextStatus === 'arrived') {
                                      onUpdateStatus(order.id, 'arrived' as OrderStatus);
                                      if(confirm('لقد وصلت للموقع! هل تم تسليم الطلب؟')) onUpdateStatus(order.id, 'delivered' as OrderStatus);
                                   } else {
                                      onUpdateStatus(order.id, nextStatus as OrderStatus);
                                   }
                                 }}
                                 className="w-full py-4 rounded-2xl text-white font-black text-sm shadow-lg flex items-center justify-center gap-3 transition-all active:scale-95"
                                 style={{ backgroundColor: brandColor }}
                               >
                                 {order.status === 'preparing' && <><Package className="w-5 h-5" /> بدء التوصيل الآن</>}
                                 {order.status === 'on_the_way' && <><Clock className="w-5 h-5" /> سأصل خلال ٥ دقائق</>}
                                 {order.status === 'five_mins' && <><MapPin className="w-5 h-5" /> لقد وصلت للموقع</>}
                                 {order.status === 'arrived' && <><CheckCircle className="w-5 h-5" /> إتمام تسليم الطلب</>}
                                 {['pending_pricing', 'awaiting_payment'].includes(order.status) && <><Clock className="w-5 h-5" /> بانتظار التأكيد</>}
                               </button>
                             )}

                             <div className="flex gap-2">
                               <button 
                                 onClick={(e) => { e.stopPropagation(); setIsChatOpen(true); }}
                                 className="flex-1 py-3.5 bg-slate-900 text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 hover:bg-black transition shadow-md"
                               >
                                 <MessageSquare className="w-4 h-4 text-blue-400" /> تحدث مع العميل
                               </button>
                             </div>
                          </div>

                          {order.status === 'pending_pricing' && (
                            <div className="mt-4 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">تسعير الأصناف الجديدة</p>
                              {(() => {
                                try {
                                  const stores = JSON.parse(order.customDetails || '[]');
                                  return stores.map((store: any, sIdx: number) => (
                                    <div key={sIdx} className="space-y-2">
                                       <p className="text-[10px] font-bold text-lime-600 bg-lime-50 px-2 py-1 rounded-md inline-block">{store.storeName}</p>
                                       {store.items.map((it: string, iIdx: number) => (
                                         <div key={iIdx} className="flex items-center gap-2">
                                           <span className="text-xs text-slate-600 flex-1 truncate">{it}</span>
                                           <input 
                                             type="number"
                                             placeholder="0"
                                             className="w-16 p-2 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-lime-500"
                                             value={itemPricing[order.id]?.[`${sIdx}-${iIdx}`] || ''}
                                             onClick={e => e.stopPropagation()}
                                             onChange={e => handleItemPriceChange(order.id, sIdx, iIdx, e.target.value)}
                                           />
                                         </div>
                                       ))}
                                    </div>
                                  ));
                                } catch(e) { return null; }
                              })()}
                              <div className="pt-3 border-t border-slate-200">
                                 <div className="flex justify-between items-center mb-3">
                                   <label className="text-xs text-slate-600 font-bold">سعر التوصيل</label>
                                   <input 
                                     type="number"
                                     placeholder={order.zone_price ? String(order.zone_price) : '0'}
                                     className="w-20 p-2 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-lime-500"
                                     value={deliveryPricing[order.id] || ''}
                                     onClick={e => e.stopPropagation()}
                                     onChange={e => setDeliveryPricing(prev => ({...prev, [order.id]: e.target.value}))}
                                   />
                                 </div>
                                 <div className="flex justify-between items-center">
                                   <div className="flex flex-col">
                                     <span className="text-[10px] text-slate-400 font-bold">إجمالي السعر (المنتجات + التوصيل)</span>
                                     <span className="text-sm font-black text-lime-600">
                                       {Object.values(itemPricing[order.id] || {}).reduce((s: number, p: any) => s + (parseFloat(p as string) || 0), 0) + 
                                        (parseFloat(deliveryPricing[order.id]) > 0 ? parseFloat(deliveryPricing[order.id]) : (order.zone_price || 0))} ج.م
                                     </span>
                                   </div>
                                   <button 
                                     onClick={(e) => { e.stopPropagation(); submitFlexiblePrice(order) }}
                                     className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-xs font-black hover:bg-black"
                                   >
                                     إرسال السعر
                                   </button>
                                 </div>
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {onDeleteOrder && ['pending_pricing', 'awaiting_payment', 'preparing'].includes(order.status) && !order.isAccepted && (
                        <button 
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            if(confirm('هل أنت متأكد من إلغاء هذا الطلب؟')) onDeleteOrder(order.id);
                          }} 
                          className="w-full mt-2 flex justify-center gap-1.5 text-red-500 py-2 rounded-xl text-[10px] font-bold hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> إلغاء الطلب
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Chat Modal / Overlay */}
        {isChatOpen && selectedOrderId && (
          <div className="fixed inset-0 z-[70] bg-white md:absolute md:inset-0 flex flex-col">
            <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-slate-400" />
                </div>
                <div>
                  <p className="font-bold text-sm">محادثة مع العميل</p>
                  <p className="text-[10px] text-slate-400">طلب رقم #{selectedOrderId}</p>
                </div>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="p-2 hover:bg-slate-800 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            
             <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
               {chatHistory.map((msg, i) => (
                 <div key={i} className={`flex ${msg.sender === 'driver' ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[85%] p-3 px-4 rounded-[1.5rem] text-sm shadow-sm border ${
                      msg.sender === 'driver' 
                        ? 'bg-blue-600 text-white rounded-tr-none border-blue-500' 
                        : 'bg-white text-slate-900 border-slate-100 rounded-tl-none'
                    }`}>
                      <p className="font-medium leading-relaxed">{msg.text}</p>
                      <p className={`text-[8px] mt-1.5 flex items-center gap-1 ${msg.sender === 'driver' ? 'text-blue-100 justify-start' : 'text-slate-400 justify-end'}`}>
                        {new Date(msg.time).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                        {msg.sender === 'driver' && <CheckCircle className="w-2.5 h-2.5" />}
                      </p>
                    </div>
                 </div>
               ))}
               {chatHistory.length === 0 && (
                 <div className="text-center py-10 opacity-40">
                   <MessageSquare className="w-12 h-12 mx-auto mb-2" />
                   <p className="text-xs">ابدأ المحادثة مع العميل الآن</p>
                 </div>
               )}
            </div>

            <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
              <input 
                type="text" 
                value={chatMessage}
                onChange={e => setChatMessage(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSendMessage(selectedOrderId)}
                placeholder="اكتب رسالتك هنا..."
                className="flex-1 bg-slate-100 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button 
                onClick={() => handleSendMessage(selectedOrderId)}
                className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition active:scale-95"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
