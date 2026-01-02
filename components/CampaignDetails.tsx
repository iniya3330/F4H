
import React, { useState } from 'react';
import { 
  ArrowLeft, 
  MapPin, 
  Hospital, 
  Share2, 
  ShieldCheck, 
  Users, 
  BookOpen,
  Zap,
  CheckCircle2,
  FileCheck
} from 'lucide-react';
import { Campaign } from '../types';
import { Language, translations } from '../translations';

interface Props {
  campaign: Campaign;
  onBack: () => void;
  onDonate: (amount: number) => void;
  language: Language;
}

const CampaignDetails: React.FC<Props> = ({ campaign, onBack, onDonate, language }) => {
  const [donationAmount, setDonationAmount] = useState<string>('500');
  
  const t = translations[language];
  const progress = Math.min((campaign.raisedAmount / campaign.targetAmount) * 100, 100);
  const isFullyFunded = campaign.raisedAmount >= campaign.targetAmount;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-10 font-black uppercase text-xs tracking-widest">
        <ArrowLeft className="w-4 h-4" />
        {t.backToCampaigns}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <div className="relative rounded-[2.5rem] overflow-hidden aspect-video shadow-2xl border-4 border-white">
            <img src={campaign.imageUrl} alt={campaign.title} className="w-full h-full object-cover" />
            {campaign.isEmergency && !isFullyFunded && (
              <div className="absolute top-8 left-8 bg-rose-500 text-white text-xs font-black tracking-widest px-5 py-2.5 rounded-full flex items-center gap-2 shadow-2xl uppercase">
                <Zap className="w-4 h-4 fill-current" />
                {t.criticalEmergency}
              </div>
            )}
            {isFullyFunded && (
              <div className="absolute inset-0 bg-green-500/20 backdrop-blur-[2px] flex items-center justify-center">
                 <div className="bg-white/95 px-8 py-4 rounded-[2rem] shadow-2xl flex items-center gap-3 animate-in zoom-in duration-500">
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                    <span className="text-2xl font-black text-slate-900 uppercase tracking-tighter">{t.fullyFunded}</span>
                 </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 leading-[1.1] tracking-tighter">
              {campaign.title}
            </h1>
            
            <div className="flex flex-wrap gap-4 text-[10px] font-black uppercase tracking-widest">
              <div className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full text-slate-600 border border-slate-200">
                <MapPin className="w-4 h-4 text-rose-500" />
                {campaign.location}
              </div>
              <div className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full text-slate-600 border border-slate-200">
                <Hospital className="w-4 h-4 text-indigo-500" />
                {campaign.hospitalName}
              </div>
              <div className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full text-slate-600 border border-slate-200">
                <Users className="w-4 h-4 text-slate-500" />
                {campaign.donorsCount} {t.donors}
              </div>
            </div>
          </div>

          <div className="bg-indigo-50/50 rounded-[2.5rem] p-8 border border-indigo-100 space-y-6">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-7 h-7 text-indigo-600" />
              <h3 className="text-xl font-black text-indigo-950 uppercase tracking-tight">Trust & Verification Hub</h3>
            </div>
            
            <p className="text-sm text-slate-600 font-medium leading-relaxed">
              At F4H, we prioritize authenticity. This campaign has been verified against the medical records and hospital documentation provided below.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaign.verifiedDocuments && campaign.verifiedDocuments.length > 0 ? (
                campaign.verifiedDocuments.map((doc, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-indigo-100 shadow-sm group hover:border-indigo-400 transition-colors">
                    <div className="p-2 bg-green-50 rounded-lg group-hover:bg-green-100 transition-colors">
                      <FileCheck className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs font-black text-slate-900 truncate">{doc}</p>
                      <p className="text-[10px] font-bold text-green-600 uppercase tracking-widest">Verified Authenticity</p>
                    </div>
                  </div>
                ))
              ) : (
                <>
                  <div className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-indigo-100 shadow-sm opacity-80">
                    <FileCheck className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="text-xs font-black text-slate-900">Hospital Verification</p>
                      <p className="text-[10px] font-bold text-green-600 uppercase tracking-widest">System Verified</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-indigo-100 shadow-sm opacity-80">
                    <FileCheck className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="text-xs font-black text-slate-900">Identity Authentication</p>
                      <p className="text-[10px] font-bold text-green-600 uppercase tracking-widest">System Verified</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-black flex items-center gap-3 text-indigo-900 uppercase tracking-widest">
              <BookOpen className="w-6 h-6 text-indigo-600" /> {t.patientsStory}
            </h3>
            <div className="text-slate-700 leading-relaxed text-lg font-medium whitespace-pre-line border-l-4 border-indigo-100 pl-8">
              {campaign.description}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-[3rem] p-10 border border-slate-200 shadow-2xl sticky top-24">
            <div className="mb-8">
              <div className="flex justify-between items-end mb-4">
                <span className={`text-4xl font-black tracking-tighter ${isFullyFunded ? 'text-green-600' : 'text-slate-900'}`}>
                  ₹{campaign.raisedAmount.toLocaleString('en-IN')}
                </span>
                <span className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">{t.raised}</span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mb-2">
                <div 
                  className={`${isFullyFunded ? 'bg-green-500' : 'bg-gradient-to-r from-rose-600 to-rose-400'} h-full rounded-full transition-all duration-1000`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                <span>{progress.toFixed(0)}%</span>
                <span>{t.goal}: ₹{campaign.targetAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {!isFullyFunded ? (
              <>
                <div className="grid grid-cols-3 gap-3 mb-8">
                  {['500', '1000', '2000'].map(amount => (
                    <button
                      key={amount}
                      onClick={() => setDonationAmount(amount)}
                      className={`py-3 px-4 rounded-2xl border-2 font-black text-sm transition-all ${
                        donationAmount === amount 
                          ? 'border-rose-500 bg-rose-50 text-rose-600' 
                          : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'
                      }`}
                    >
                      ₹{amount}
                    </button>
                  ))}
                </div>

                <div className="relative mb-8">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-black text-lg">₹</span>
                  <input 
                    type="number"
                    value={donationAmount}
                    onChange={e => setDonationAmount(e.target.value)}
                    className="w-full pl-10 pr-4 py-5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none font-black text-xl text-slate-900"
                    placeholder="0"
                  />
                </div>

                <button 
                  onClick={() => onDonate(Number(donationAmount))}
                  className="w-full py-5 bg-rose-600 text-white rounded-[1.5rem] font-black text-xl hover:bg-rose-700 transition-all shadow-xl active:scale-95 mb-4 uppercase tracking-widest"
                >
                  {t.donateDirectly}
                </button>
              </>
            ) : (
              <div className="mb-8 p-6 bg-green-50 border-2 border-green-100 rounded-[2rem] text-center">
                 <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="w-7 h-7 text-green-600" />
                 </div>
                 <h4 className="text-xl font-black text-green-800 tracking-tight mb-1">{t.fullyFunded}</h4>
                 <p className="text-xs text-green-600 font-medium">This campaign has successfully reached its goal. No further donations are being accepted.</p>
              </div>
            )}

            <button className="w-full py-4 bg-white border-2 border-slate-100 text-slate-700 rounded-[1.5rem] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-50 transition-all">
              <Share2 className="w-4 h-4" />
              {t.shareFundraiser}
            </button>

            <div className="mt-10 pt-10 border-t border-slate-100 space-y-6">
              <div className="flex items-start gap-4">
                <ShieldCheck className="w-6 h-6 text-green-600 shrink-0" />
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{t.transparencyGuarantee}</p>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    {t.guaranteeText}
                  </p>
                </div>
              </div>
              {campaign.emergencyAdvance > 0 && (
                <div className={`flex items-start gap-4 p-4 rounded-2xl border ${isFullyFunded ? 'bg-slate-50 border-slate-100 grayscale opacity-60' : 'bg-amber-50 border-amber-100'}`}>
                  <Zap className={`w-6 h-6 shrink-0 ${isFullyFunded ? 'text-slate-400' : 'text-amber-500'}`} />
                  <div className="space-y-1">
                    <p className={`text-[10px] font-black uppercase tracking-widest ${isFullyFunded ? 'text-slate-500' : 'text-amber-800'}`}>
                      {isFullyFunded ? 'Emergency Advance Recovered' : t.emergencyActive}
                    </p>
                    <p className={`text-xs font-medium leading-relaxed ${isFullyFunded ? 'text-slate-400' : 'text-amber-700'}`}>
                      {isFullyFunded ? 'The initial advance has been successfully recovered from donations.' : `${t.emergencyText} (₹${campaign.emergencyAdvance.toLocaleString('en-IN')})`}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetails;
