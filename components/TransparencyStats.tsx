
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { ArrowLeft, ShieldCheck, HeartPulse, IndianRupee, Users } from 'lucide-react';
import { Language, translations } from '../translations';

interface Props {
  onBack: () => void;
  language: Language;
}

const DATA_EN = [
  { name: 'Cancer Support', value: 45 },
  { name: 'Heart Surgeries', value: 30 },
  { name: 'Accident Relief', value: 15 },
  { name: 'Other Critical', value: 10 },
];

const DATA_HI = [
  { name: 'कैंसर सहायता', value: 45 },
  { name: 'हृदय शल्य चिकित्सा', value: 30 },
  { name: 'दुर्घटना राहत', value: 15 },
  { name: 'अन्य महत्वपूर्ण', value: 10 },
];

const IMPACT_DATA = [
  { month: 'Jan', funds: 1200000 },
  { month: 'Feb', funds: 1500000 },
  { month: 'Mar', funds: 1800000 },
  { month: 'Apr', funds: 2100000 },
  { month: 'May', funds: 2800000 },
  { month: 'Jun', funds: 3500000 },
];

const COLORS = ['#e11d48', '#4f46e5', '#f59e0b', '#10b981'];

const TransparencyStats: React.FC<Props> = ({ onBack, language }) => {
  const t = translations[language];
  const chartData = language === 'hi' ? DATA_HI : DATA_EN;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-10 font-black uppercase text-xs tracking-widest">
        <ArrowLeft className="w-4 h-4" />
        {t.backToCampaigns}
      </button>

      <div className="mb-16">
        <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tighter">{t.dashboard}</h1>
        <p className="text-lg text-slate-600 max-w-2xl font-medium">
          {t.trustText}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-16">
        {[
          { label: t.livesImpacted, value: '1,248', icon: HeartPulse, color: 'text-rose-600', bg: 'bg-rose-50' },
          { label: t.totalRaised, value: '₹2.4Cr', icon: IndianRupee, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: t.activeDonors, value: '45.2K', icon: Users, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: t.advances, value: '₹45L', icon: ShieldCheck, color: 'text-green-600', bg: 'bg-green-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
            <div className={`p-4 rounded-2xl w-fit mb-6 shadow-sm ${stat.bg}`}>
              <stat.icon className={`w-7 h-7 ${stat.color}`} />
            </div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{stat.label}</p>
            <p className="text-4xl font-black text-slate-900 tracking-tighter">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
          <h3 className="text-2xl font-black text-slate-900 mb-10 tracking-tight">{t.fundsDistribution}</h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-6 mt-10">
            {chartData.map((entry, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-lg shadow-sm" style={{ backgroundColor: COLORS[index] }} />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{entry.name} ({entry.value}%)</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
          <h3 className="text-2xl font-black text-slate-900 mb-10 tracking-tight">{t.growthTitle}</h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={IMPACT_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 900 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 900 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                />
                <Bar dataKey="funds" fill="#4f46e5" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-12 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 text-center bg-slate-50 py-4 rounded-2xl border border-slate-100 italic">
            {t.zeroNote}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TransparencyStats;
