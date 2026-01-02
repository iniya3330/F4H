
import React from 'react';
import { MapPin, Users, HeartPulse, Zap, CheckCircle } from 'lucide-react';
import { Campaign } from '../types';
import { Language, translations } from '../translations';

interface Props {
  campaign: Campaign;
  language: Language;
  onClick: () => void;
}

const CampaignCard: React.FC<Props> = ({ campaign, language, onClick }) => {
  const t = translations[language];
  const progress = Math.min((campaign.raisedAmount / campaign.targetAmount) * 100, 100);
  const isFullyFunded = campaign.raisedAmount >= campaign.targetAmount;

  return (
    <div 
      className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group"
      onClick={onClick}
    >
      <div className="relative h-52 overflow-hidden">
        <img 
          src={campaign.imageUrl} 
          alt={campaign.title} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        {campaign.isEmergency && !isFullyFunded && (
          <div className="absolute top-4 left-4 bg-rose-500 text-white text-[10px] font-black tracking-widest px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg pulse-soft uppercase">
            <Zap className="w-3 h-3 fill-current" />
            {t.emergency}
          </div>
        )}
        {isFullyFunded && (
          <div className="absolute top-4 left-4 bg-green-500 text-white text-[10px] font-black tracking-widest px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg uppercase">
            <CheckCircle className="w-3.5 h-3.5 fill-current" />
            {t.fullyFunded}
          </div>
        )}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-slate-800 text-[10px] font-black tracking-widest px-3 py-1.5 rounded-full flex items-center gap-1 shadow-sm uppercase">
          <MapPin className="w-3 h-3 text-rose-500" />
          {campaign.location}
        </div>
      </div>

      <div className="p-6">
        <h3 className={`text-lg font-black mb-2 line-clamp-1 transition-colors ${isFullyFunded ? 'text-slate-900' : 'text-slate-900 group-hover:text-rose-600'}`}>
          {campaign.title}
        </h3>
        
        <div className="flex items-center gap-2 mb-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
          <HeartPulse className="w-3.5 h-3.5 text-indigo-500" />
          {campaign.medicalCondition}
        </div>

        <div className="space-y-4">
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div 
              className={`${isFullyFunded ? 'bg-green-500' : 'bg-gradient-to-r from-rose-500 to-rose-400'} h-full rounded-full transition-all duration-1000`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{t.raised}</p>
              <p className={`text-xl font-black ${isFullyFunded ? 'text-green-600' : 'text-slate-900'}`}>₹{campaign.raisedAmount.toLocaleString('en-IN')}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{t.goal}</p>
              <p className="text-sm font-black text-slate-600">₹{campaign.targetAmount.toLocaleString('en-IN')}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-black uppercase tracking-widest">
              <Users className="w-3.5 h-3.5" />
              <span>{campaign.donorsCount} {t.donors}</span>
            </div>
            <span className={`font-black text-sm uppercase tracking-widest ${isFullyFunded ? 'text-green-600' : 'text-rose-600'}`}>
              {isFullyFunded ? t.fullyFunded : t.donateNow}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignCard;
