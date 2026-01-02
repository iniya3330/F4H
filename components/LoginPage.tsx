
import React, { useState } from 'react';
import { 
  Mail, 
  Lock, 
  ArrowRight, 
  ShieldCheck, 
  Loader2,
  User,
  X,
  Languages
} from 'lucide-react';
import { F4HLogo } from './Logo';
import { Language, translations } from '../translations';

const GoogleIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

// Added missing Props interface to satisfy React.FC<Props>
interface Props {
  onLogin: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

const LoginPage: React.FC<Props> = ({ onLogin, language, onLanguageChange }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showAccountSelector, setShowAccountSelector] = useState(false);

  const t = translations[language];

  const mockAccounts = [
    { name: 'Alex Thompson', email: 'alex.t@gmail.com', avatar: 'AT' },
    { name: 'Sarah Wilson', email: 's.wilson88@gmail.com', avatar: 'SW' },
    { name: 'John Doe', email: 'john.doe.dev@gmail.com', avatar: 'JD' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLogin();
    }, 1200);
  };

  const handleGoogleLogin = (email: string) => {
    setShowAccountSelector(false);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLogin();
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-200 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-200 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-2 bg-white/60 backdrop-blur-md p-1.5 rounded-full border border-white shadow-sm">
            <Languages className="w-4 h-4 ml-3 text-indigo-400" />
            <button 
              onClick={() => onLanguageChange('en')}
              className={`px-4 py-1.5 rounded-full text-[10px] font-black transition-all ${language === 'en' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-500 hover:text-indigo-600'}`}
            >
              ENGLISH
            </button>
            <button 
              onClick={() => onLanguageChange('hi')}
              className={`px-4 py-1.5 rounded-full text-[10px] font-black transition-all ${language === 'hi' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-500 hover:text-indigo-600'}`}
            >
              हिंदी
            </button>
          </div>
        </div>

        <div className="bg-[#E6E6FA] rounded-[3.5rem] p-8 md:p-10 shadow-[0_32px_80px_-20px_rgba(129,140,248,0.3)] border-4 border-white space-y-8 relative overflow-hidden animate-in zoom-in-95 duration-500">
          
          {showAccountSelector && (
            <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-md animate-in fade-in duration-300 flex flex-col p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">{t.chooseAccount}</h3>
                <button onClick={() => setShowAccountSelector(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              <p className="text-sm text-slate-500 mb-6">to continue to <span className="font-bold text-indigo-600">F4H</span></p>
              
              <div className="space-y-2">
                {mockAccounts.map((acc) => (
                  <button key={acc.email} onClick={() => handleGoogleLogin(acc.email)} className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-indigo-50 transition-all border border-transparent hover:border-indigo-100 group">
                    <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">{acc.avatar}</div>
                    <div className="text-left">
                      <p className="font-bold text-slate-900 text-sm group-hover:text-indigo-700">{acc.name}</p>
                      <p className="text-xs text-slate-500">{acc.email}</p>
                    </div>
                  </button>
                ))}
                <button className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-all border border-transparent">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><User className="w-5 h-5" /></div>
                  <p className="text-sm font-medium text-slate-600">{t.useAnotherAccount}</p>
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col items-center text-center">
            <div className="bg-white p-5 rounded-[2rem] shadow-sm mb-4 border border-indigo-50">
              <F4HLogo className="w-16 h-16 drop-shadow-sm" />
            </div>
            <h1 className="text-6xl font-black text-indigo-950 tracking-tighter">F4H</h1>
            <p className="text-indigo-700 font-bold text-[10px] tracking-[0.4em] uppercase mt-2">{t.tagline}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-indigo-800 uppercase tracking-[0.2em] ml-2">{t.emailLabel}</label>
              <div className="relative group">
                <input type="email" required placeholder="name@example.com" className="w-full pl-14 pr-4 py-4.5 bg-white rounded-2xl border border-indigo-100/50 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 outline-none transition-all text-indigo-950 placeholder:text-indigo-300" />
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-300 group-focus-within:text-indigo-600 transition-colors" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-2">
                <label className="text-[10px] font-black text-indigo-800 uppercase tracking-[0.2em]">{t.passwordLabel}</label>
                <button type="button" className="text-[10px] font-black text-indigo-700 hover:text-indigo-900 tracking-wider transition-colors">{t.forgot}</button>
              </div>
              <div className="relative group">
                <input type="password" required placeholder="••••••••" className="w-full pl-14 pr-4 py-4.5 bg-white rounded-2xl border border-indigo-100/50 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 outline-none transition-all text-indigo-950 placeholder:text-indigo-300" />
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-300 group-focus-within:text-indigo-600 transition-colors" />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="w-full py-5 bg-indigo-900 text-white rounded-2xl font-black text-lg hover:bg-indigo-950 transition-all shadow-[0_20px_40px_-12px_rgba(49,46,129,0.3)] active:scale-[0.97] flex items-center justify-center gap-3 disabled:opacity-70 group">
              {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <><span className="mr-1">{t.loginTitle}</span> <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>}
            </button>
          </form>

          <div className="space-y-5">
            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-indigo-200/50" />
              <span className="bg-[#E6E6FA] px-4 text-[9px] font-black text-indigo-500 uppercase tracking-[0.3em] absolute">{t.secureGateway}</span>
            </div>
            <button type="button" onClick={() => setShowAccountSelector(true)} className="w-full flex items-center justify-center gap-3 py-4 px-4 bg-white border border-indigo-50 rounded-2xl hover:bg-indigo-50/50 transition-all font-bold text-indigo-900 text-sm shadow-sm group">
              <GoogleIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
              {t.continueGoogle}
            </button>
          </div>

          <div className="text-center pt-2">
            <p className="text-xs text-indigo-600 font-bold tracking-wide">
              {t.newToFundEx} <button className="text-indigo-800 font-black hover:underline underline-offset-4 transition-all">{t.createAccount}</button>
            </p>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-center gap-3 text-indigo-400">
          <ShieldCheck className="w-5 h-5" />
          <span className="text-[10px] font-black tracking-[0.3em] uppercase">{t.verifiedSecurity}</span>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
