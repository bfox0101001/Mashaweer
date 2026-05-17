import { useNavigate } from 'react-router-dom';
import { User, Truck, Settings } from 'lucide-react';

export function LoginView() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        <div className="p-8 text-center bg-slate-900 text-white relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-lime-500 rounded-bl-full opacity-20 -mr-4 -mt-4"></div>
          <h1 className="text-3xl font-bold tracking-tight relative z-10">مرحباً بك</h1>
          <p className="text-slate-300 mt-2 relative z-10">اختر طريقة الدخول للتجربة</p>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="space-y-4">
            <button 
              onClick={() => navigate('/admin')}
              className="w-full flex items-center justify-center gap-3 p-4 rounded-xl border-2 border-slate-200 hover:border-lime-500 hover:bg-lime-50 text-slate-800 font-bold transition-all group"
            >
              <Settings className="w-5 h-5 text-slate-400 group-hover:text-lime-600" />
              أدمن (لوحة التحكم)
            </button>
            <button 
              onClick={() => navigate('/driver')}
              className="w-full flex items-center justify-center gap-3 p-4 rounded-xl border-2 border-slate-200 hover:border-lime-500 hover:bg-lime-50 text-slate-800 font-bold transition-all group"
            >
              <Truck className="w-5 h-5 text-slate-400 group-hover:text-lime-600" />
              مندوب التوصيل
            </button>
            <button 
              onClick={() => navigate('/client')}
              className="w-full flex items-center justify-center gap-3 p-4 rounded-xl border-2 border-slate-200 hover:border-lime-500 hover:bg-lime-50 text-slate-800 font-bold transition-all group"
            >
              <User className="w-5 h-5 text-slate-400 group-hover:text-lime-600" />
              العميل (المنيو)
            </button>
          </div>
          
          <div className="relative pt-6">
            <div className="absolute inset-0 flex items-center">
               <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-slate-500">أو سجل دخول</span>
            </div>
          </div>

          <div className="space-y-3">
             <input type="email" placeholder="البريد الإلكتروني" className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-lime-500 outline-none text-right" dir="auto" />
             <input type="password" placeholder="كلمة المرور" className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-lime-500 outline-none text-right" dir="auto" />
             <button className="w-full bg-slate-900 text-white p-3 rounded-xl font-bold hover:bg-slate-800 transition">
               تسجيل الدخول
             </button>
          </div>
          
          <p className="text-center text-sm text-slate-500 mt-4">
             ليس لديك حساب؟ <button className="text-lime-600 font-bold hover:underline">إنشاء حساب جديد</button>
          </p>
        </div>
      </div>
    </div>
  );
}
