
import React, { useState } from 'react';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Lock, 
  CreditCard, 
  Smartphone, 
  Globe, 
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { Campaign } from '../types';
import { Language, translations } from '../translations';

interface Props {
  campaign: Campaign;
  amount: number;
  onCancel: () => void;
  onSuccess: () => void;
  language: Language;
}

const PaymentPage: React.FC<Props> = ({ campaign, amount, onCancel, onSuccess, language }) => {
  const [method, setMethod] = useState<'card' | 'upi' | 'netbanking'>('card');
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);

  const t = translations[language];

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setDone(true);
      setTimeout(onSuccess, 2000);
    }, 2500);
  };

  if (done) {
    return (
      <div className="max-w-md mx-auto py-24 text-center px-4">
        <div className="flex justify-center mb-8">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center animate-bounce shadow-xl shadow-green-100/50">
            <CheckCircle2 className="w-14 h-14 text-green-600" />
          </div>
        </div>
        <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tighter">{t.paymentSuccess}</h2>
        <p className="text-slate-600 mb-10 font-medium">{t.thankYou} ₹{amount.toLocaleString('en-IN')} for {campaign.patientName}.</p>
        <div className="p-5 bg-green-50 text-green-700 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-green-200">
          {t.redirecting}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <button onClick={onCancel} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-10 font-black uppercase text-xs tracking-widest">
        <ArrowLeft className="w-4 h-4" />
        {onCancel.name.includes('Back') ? 'Go Back' : 'Cancel Donation'}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Payment Form */}
        <div className="bg-white rounded-[3rem] p-10 border border-slate-200 shadow-2xl space-y-10">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter">{t.checkout}</h2>
            <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-100">
              <Lock className="w-3.5 h-3.5" />
              {t.sslEncrypted}
            </div>
          </div>

          <div className="flex gap-3">
            {[
              { id: 'card', label: t.card, icon: CreditCard },
              { id: 'upi', label: t.upi, icon: Smartphone },
              { id: 'netbanking', label: t.netbanking, icon: Globe }
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id as any)}
                className={`flex-1 flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all ${
                  method === m.id 
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-lg shadow-indigo-100' 
                    : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'
                }`}
              >
                <m.icon className="w-7 h-7" />
                <span className="text-[10px] font-black uppercase tracking-widest">{m.label}</span>
              </button>
            ))}
          </div>

          <div className="space-y-6">
            {method === 'card' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">{t.cardNumber}</label>
                  <input type="text" placeholder="XXXX XXXX XXXX XXXX" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-mono text-lg" />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">{t.expiry}</label>
                    <input type="text" placeholder="MM / YY" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-mono text-lg" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">{t.cvv}</label>
                    <input type="password" placeholder="***" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-mono text-lg" />
                  </div>
                </div>
              </div>
            )}

            {method === 'upi' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">{t.upiId}</label>
                  <input type="text" placeholder="user@upi or 9988776655" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-mono text-lg" />
                </div>
                <p className="text-xs text-slate-400 italic font-medium px-2">{t.upiNote}</p>
              </div>
            )}

            {method === 'netbanking' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">{t.selectBank}</label>
                  <select className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-black text-slate-700">
                    <option>HDFC Bank</option>
                    <option>SBI</option>
                    <option>ICICI Bank</option>
                    <option>Axis Bank</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="pt-6">
            <button 
              onClick={handlePay}
              disabled={processing}
              className="w-full py-6 bg-indigo-900 text-white rounded-[1.5rem] font-black text-xl hover:bg-indigo-950 transition-all shadow-xl active:scale-95 disabled:opacity-70 flex items-center justify-center gap-4 uppercase tracking-widest"
            >
              {processing ? <Loader2 className="w-7 h-7 animate-spin" /> : <Lock className="w-6 h-6" />}
              {processing ? t.processing : `${t.confirmPayment}: ₹${amount.toLocaleString('en-IN')}`}
            </button>
          </div>
        </div>

        {/* Order Summary */}
        <div className="space-y-8">
          <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
            <h3 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-widest">{t.summary}</h3>
            <div className="space-y-6">
              <div className="flex gap-6">
                <img src={campaign.imageUrl} className="w-24 h-24 object-cover rounded-3xl shrink-0 border border-slate-100 shadow-sm" alt="" />
                <div className="pt-2">
                  <h4 className="font-black text-slate-900 text-lg line-clamp-1 tracking-tight">{campaign.title}</h4>
                  <p className="text-xs text-slate-400 font-black uppercase tracking-widest mt-1">{t.recipient}: {campaign.patientName}</p>
                </div>
              </div>

              <div className="pt-8 space-y-4 border-t border-slate-100">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400 font-black uppercase tracking-widest">{t.donationAmount}</span>
                  <span className="font-black text-slate-900 text-lg">₹{amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400 font-black uppercase tracking-widest">{t.platformFee}</span>
                  <span className="font-black text-green-600 bg-green-50 px-3 py-1 rounded-full text-xs">{t.free}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400 font-black uppercase tracking-widest">{t.processingFee}</span>
                  <span className="font-black text-green-600 bg-green-50 px-3 py-1 rounded-full text-xs">{t.covered}</span>
                </div>
              </div>

              <div className="pt-8 border-t border-slate-100 flex justify-between items-end">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{t.totalToPay}</span>
                <span className="text-4xl font-black text-indigo-600 tracking-tighter">₹{amount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="p-8 bg-indigo-900 text-indigo-100 rounded-[2.5rem] flex items-start gap-5 shadow-xl shadow-indigo-900/20">
            <ShieldCheck className="w-10 h-10 shrink-0 text-indigo-400" />
            <div className="space-y-2">
              <p className="font-black text-white text-base uppercase tracking-tight">{t.directDisbursement}</p>
              <p className="text-xs font-medium opacity-80 leading-relaxed">{t.directText}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
