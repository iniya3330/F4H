
import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  PlusCircle, 
  TrendingUp, 
  AlertCircle, 
  LogOut,
  Globe
} from 'lucide-react';
import { Campaign } from './types';
import { Language, translations } from './translations';
import CampaignCard from './components/CampaignCard';
import CreateCampaign from './components/CreateCampaign';
import CampaignDetails from './components/CampaignDetails';
import TransparencyStats from './components/TransparencyStats';
import PaymentPage from './components/PaymentPage';
import LoginPage from './components/LoginPage';
import Chatbot from './components/Chatbot';
import { F4HLogo } from './components/Logo';

const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: '1',
    title: 'Help Sarah Fight Acute Leukemia',
    patientName: 'Sarah Jenkins',
    medicalCondition: 'Acute Lymphoblastic Leukemia',
    description: 'Sarah is a vibrant 7-year-old who was recently diagnosed with Leukemia. She needs immediate chemotherapy and a bone marrow transplant.',
    targetAmount: 4500000,
    raisedAmount: 2600000,
    emergencyAdvance: 800000,
    isEmergency: true,
    hospitalName: 'Apollo Hospitals',
    location: 'Mumbai, MH',
    imageUrl: 'https://picsum.photos/seed/sarah/800/400',
    createdAt: new Date().toISOString(),
    donorsCount: 428,
    contactNumber: '9876543210',
    payoutDetails: {
      type: 'upi',
      upiId: 'sarah.jenkins@upi'
    }
  },
  {
    id: '2',
    title: 'Support David’s Heart Valve Replacement',
    patientName: 'David Chen',
    medicalCondition: 'Mitral Valve Regurgitation',
    description: 'David is the sole breadwinner for his family of four. He requires urgent heart surgery to continue supporting his loved ones.',
    targetAmount: 1800000,
    raisedAmount: 650000,
    emergencyAdvance: 0,
    isEmergency: false,
    hospitalName: 'Fortis Memorial Research Institute',
    location: 'Gurugram, HR',
    imageUrl: 'https://picsum.photos/seed/david/800/400',
    createdAt: new Date().toISOString(),
    donorsCount: 112,
    contactNumber: '9123456789',
    payoutDetails: {
      type: 'bank',
      accountNumber: '1234567890',
      ifscCode: 'ICIC0001234',
      bankName: 'ICICI Bank'
    }
  }
];

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  const [view, setView] = useState<'home' | 'create' | 'details' | 'stats' | 'payment'>('home');
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [pendingDonationAmount, setPendingDonationAmount] = useState<number>(0);

  const t = translations[language];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  if (!isAuthenticated) {
    return (
      <LoginPage 
        onLogin={() => setIsAuthenticated(true)} 
        language={language} 
        onLanguageChange={setLanguage}
      />
    );
  }

  const handleCreate = (newCampaign: Campaign) => {
    setCampaigns([newCampaign, ...campaigns]);
    setView('home');
  };

  const startDonationFlow = (amount: number) => {
    setPendingDonationAmount(amount);
    setView('payment');
  };

  const handlePaymentSuccess = () => {
    if (!selectedCampaign) return;
    
    const updatedCampaigns = campaigns.map(c => 
      c.id === selectedCampaign.id 
        ? { ...c, raisedAmount: c.raisedAmount + pendingDonationAmount, donorsCount: c.donorsCount + 1 } 
        : c
    );
    
    setCampaigns(updatedCampaigns);
    
    const current = updatedCampaigns.find(c => c.id === selectedCampaign.id);
    if (current) {
      setSelectedCampaign(current);
    }
    
    setView('details');
  };

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-500">
      <header className="sticky top-0 z-50 glass-effect border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer group select-none"
            onClick={() => {
              setSelectedCampaign(null);
              setView('home');
            }}
          >
            <F4HLogo className="w-10 h-10 group-hover:scale-105 transition-transform" />
            <span className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
              F4H
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-600">
            <button onClick={() => { setSelectedCampaign(null); setView('home'); }} className="hover:text-indigo-600 transition-colors uppercase tracking-widest text-[10px] font-black">{t.explore}</button>
            <button onClick={() => setView('stats')} className="hover:text-indigo-600 transition-colors uppercase tracking-widest text-[10px] font-black">{t.transparency}</button>
            <a href="#" className="hover:text-indigo-600 transition-colors uppercase tracking-widest text-[10px] font-black">{t.howItWorks}</a>
          </nav>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setView('create')}
              className="hidden sm:flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              {t.startFundraiser}
            </button>
            
            <button 
              onClick={() => setIsAuthenticated(false)}
              className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        {view === 'home' && (
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="mb-16 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-6">
                <Globe className="w-3 h-3" />
                {t.tagline}
              </div>
              
              <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 leading-[1.1] tracking-tight">
                {t.heroTitle}
              </h1>
              <p className="text-xl text-slate-600 max-w-2xl mb-12 font-medium leading-relaxed">
                {t.heroSubtitle}
              </p>
              
              <div className="flex flex-wrap gap-4 items-center justify-center md:justify-start">
                <div className="flex items-center gap-2 px-5 py-3 bg-green-50 text-green-700 rounded-full text-xs font-black uppercase tracking-widest border border-green-100 shadow-sm">
                  <ShieldCheck className="w-4 h-4" />
                  {t.zeroFees}
                </div>
                <div className="flex items-center gap-2 px-5 py-3 bg-indigo-50 text-indigo-700 rounded-full text-xs font-black uppercase tracking-widest border border-indigo-100 shadow-sm">
                  <TrendingUp className="w-4 h-4" />
                  {t.aiAssisted}
                </div>
                <div className="flex items-center gap-2 px-5 py-3 bg-amber-50 text-amber-700 rounded-full text-xs font-black uppercase tracking-widest border border-amber-100 shadow-sm">
                  <AlertCircle className="w-4 h-4" />
                  {t.emergencyFund}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {campaigns.map(campaign => (
                <CampaignCard 
                  key={campaign.id} 
                  campaign={campaign} 
                  language={language}
                  onClick={() => {
                    setSelectedCampaign(campaign);
                    setView('details');
                  }} 
                />
              ))}
            </div>
          </div>
        )}

        {view === 'create' && (
          <CreateCampaign 
            language={language}
            onBack={() => setView('home')} 
            onSubmit={handleCreate} 
          />
        )}

        {view === 'details' && selectedCampaign && (
          <CampaignDetails 
            campaign={selectedCampaign} 
            language={language}
            onBack={() => {
              setSelectedCampaign(null);
              setView('home');
            }} 
            onDonate={startDonationFlow}
          />
        )}

        {view === 'payment' && selectedCampaign && (
          <PaymentPage 
            campaign={selectedCampaign}
            amount={pendingDonationAmount}
            language={language}
            onCancel={() => setView('details')}
            onSuccess={handlePaymentSuccess}
          />
        )}

        {view === 'stats' && (
          <TransparencyStats onBack={() => setView('home')} language={language} />
        )}
      </main>

      <Chatbot language={language} />

      <footer className="bg-slate-900 text-slate-400 py-20 px-4 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-3 mb-8">
              <F4HLogo className="w-12 h-12" />
              <span className="text-4xl font-black text-white tracking-tighter">F4H</span>
            </div>
            <p className="max-w-md text-slate-400 text-lg leading-relaxed font-medium">
              A mission-driven platform dedicated to ensuring that financial barriers never stand in the way of healthcare. 100% of your donations go directly to the patient's hospital bills.
            </p>
          </div>
          <div>
            <h4 className="text-white font-black uppercase text-xs tracking-[0.3em] mb-8">{t.explore}</h4>
            <ul className="space-y-4 text-xs font-black tracking-widest uppercase">
              <li><button onClick={() => { setSelectedCampaign(null); setView('home'); }} className="hover:text-white transition-colors">Browse Fundraisers</button></li>
              <li><button onClick={() => setView('stats')} className="hover:text-white transition-colors">Transparency Report</button></li>
              <li><a href="#" className="hover:text-white transition-colors">Success Stories</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Emergency Fund</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-black uppercase text-xs tracking-[0.3em] mb-8">Legal</h4>
            <ul className="space-y-4 text-xs font-black tracking-widest uppercase">
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Hospital Verification</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-8 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
          <p>&copy; {new Date().getFullYear()} F4H Foundation. {t.tagline}</p>
          <div className="flex gap-8">
             <button onClick={() => setLanguage('en')} className={`hover:text-white ${language === 'en' ? 'text-indigo-400' : ''}`}>English</button>
             <button onClick={() => setLanguage('hi')} className={`hover:text-white ${language === 'hi' ? 'text-indigo-400' : ''}`}>हिंदी</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
