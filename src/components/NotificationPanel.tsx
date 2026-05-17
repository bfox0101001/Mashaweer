import React, { useEffect, useState, useRef } from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';

export interface AppNotification {
  id: string | number;
  title: string;
  message: string;
  time: string | number | Date;
  read?: boolean;
}

interface Props {
  notifications: AppNotification[];
  brandColorClass?: string;
  brandBgClass?: string;
}

export function NotificationPanel({ notifications: propNotifications, brandColorClass = 'text-blue-500', brandBgClass = 'bg-blue-50' }: Props) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const prevNotifsRef = useRef<AppNotification[]>([]);

  useEffect(() => {
    const prev = prevNotifsRef.current;
    
    if (propNotifications.length > 0) {
       const hasNew = prev.length > 0 && propNotifications[0].id !== prev[0].id;
       if (hasNew) {
          try { 
            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
            audio.play().catch(() => {}); 
          } catch(e) {}
       }
    }

    const merged = propNotifications.map(n => {
       const existing = prev.find(ext => ext.id === n.id);
       return { ...n, read: existing ? existing.read : false };
    });

    setNotifications(merged);
    prevNotifsRef.current = merged;
  }, [propNotifications]);

  const markAsRead = (id: string | number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  if (notifications.length === 0) {
    return (
       <div className="text-center py-20 animate-in fade-in zoom-in duration-300">
          <Bell className="w-16 h-16 mx-auto text-slate-200 mb-4" />
          <p className="text-slate-400 font-bold">لا توجد إشعارات حالياً</p>
       </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      {notifications.map(n => (
        <div 
          key={n.id} 
          onClick={() => markAsRead(n.id)}
          className={`p-6 rounded-3xl shadow-sm border flex items-start gap-4 cursor-pointer transition-all duration-300 ${n.read ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-200 hover:shadow-md hover:-translate-y-0.5'}`}
        >
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${n.read ? 'bg-slate-100 text-slate-400' : `${brandBgClass} ${brandColorClass}`}`}>
            {n.read ? <CheckCircle2 className="w-6 h-6" /> : <Bell className="w-6 h-6 animate-bounce" style={{ animationIterationCount: 3 }} />}
          </div>
          <div className="flex-1">
            <h4 className={`font-black ${n.read ? 'text-slate-600' : 'text-slate-900'}`}>{n.title}</h4>
            <p className={`text-sm mt-1 leading-relaxed ${n.read ? 'text-slate-400' : 'text-slate-500'}`}>{n.message}</p>
            <p className="text-[10px] text-slate-400 mt-2 font-bold">{new Date(n.time).toLocaleString('ar-EG')}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
