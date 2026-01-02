
import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowLeft, 
  Sparkles, 
  Loader2, 
  Wand2, 
  MapPin, 
  Hospital, 
  Stethoscope, 
  IndianRupee, 
  ExternalLink,
  FileText,
  Upload,
  CheckCircle,
  X,
  AlertCircle,
  ShieldCheck,
  FileSearch,
  ClipboardCheck,
  UserCheck,
  Receipt,
  Camera,
  Video,
  AlertTriangle,
  Phone,
  Banknote
} from 'lucide-react';
import { Campaign, GovScheme } from '../types';
import { Language, translations } from '../translations';
import { generateCampaignContent, generateCampaignImage, findGovSchemes, verifyMedicalDocument, verifyEmergencyVideoFrame, verifyUpiNumber } from '../services/geminiService';

interface Props {
  onBack: () => void;
  onSubmit: (campaign: Campaign) => void;
  language: Language;
}

interface UploadedFile {
  id: string;
  name: string;
  status: 'verifying' | 'valid' | 'invalid';
  typeDetected?: string;
  error?: string;
}

const REQUIRED_DOCS = [
  { id: 'admission', label: 'Hospital Admission Letter', icon: Hospital, desc: 'Proof of current inpatient status' },
  { id: 'estimate', label: 'Medical Estimate / Bill', icon: Receipt, desc: 'Verified cost of treatment' },
  { id: 'identity', label: 'Identity Proof (Aadhar/PAN)', icon: UserCheck, desc: 'Patient/Guardian KYC' },
  { id: 'prescription', label: 'Doctor Prescription', icon: Stethoscope, desc: 'Clinical diagnosis report' }
];

const CreateCampaign: React.FC<Props> = ({ onBack, onSubmit, language }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    patientName: '',
    medicalCondition: '',
    hospitalName: '',
    amountNeeded: '',
    location: '',
    isEmergency: false,
    contactNumber: '',
    accountNumber: '',
    ifscCode: '',
    bankName: ''
  });

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [aiContent, setAiContent] = useState<{ title: string; description: string } | null>(null);
  const [aiImage, setAiImage] = useState<string>('');
  const [schemes, setSchemes] = useState<GovScheme[]>([]);
  
  // UPI / Payout States
  const [upiStatus, setUpiStatus] = useState<'idle' | 'checking' | 'verified' | 'failed'>('idle');
  const [payoutType, setPayoutType] = useState<'upi' | 'bank'>('upi');
  const [upiHolderName, setUpiHolderName] = useState<string>('');

  // Video Recording States
  const [isRecording, setIsRecording] = useState(false);
  const [videoStatus, setVideoStatus] = useState<'none' | 'recording' | 'verifying' | 'valid' | 'invalid'>('none');
  const [videoError, setVideoError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[language];

  const checkUpi = async () => {
    if (!formData.contactNumber || formData.contactNumber.length < 10) return;
    setUpiStatus('checking');
    
    try {
      const result = await verifyUpiNumber(formData.contactNumber);
      if (result.isValidUpi) {
        setUpiStatus('verified');
        setPayoutType('upi');
        setUpiHolderName(result.associatedName || 'Verified Payout Holder');
      } else {
        setUpiStatus('failed');
        setPayoutType('bank');
      }
    } catch (err) {
      setUpiStatus('failed');
      setPayoutType('bank');
    }
  };

  const handleGenerate = async () => {
    if (!formData.patientName || !formData.medicalCondition) return;
    setLoading(true);
    try {
      const [content, imageUrl, suggestedSchemes] = await Promise.all([
        generateCampaignContent({
          ...formData,
          amountNeeded: Number(formData.amountNeeded),
          language
        }),
        generateCampaignImage(`${formData.medicalCondition} medical patient treatment hospital care`),
        findGovSchemes(formData.medicalCondition, formData.location, language)
      ]);
      
      setAiContent(content);
      setAiImage(imageUrl);
      setSchemes(suggestedSchemes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
      setVideoStatus('recording');
      setIsRecording(true);
    } catch (err) {
      console.error(err);
      setVideoError('Camera access denied');
    }
  };

  const stopCameraAndVerify = async () => {
    setIsRecording(false);
    setVideoStatus('verifying');

    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const base64 = canvas.toDataURL('image/jpeg');

      try {
        const result = await verifyEmergencyVideoFrame(base64);
        setVideoStatus(result.valid ? 'valid' : 'invalid');
        setVideoError(result.valid ? '' : result.reason);
      } catch (err) {
        setVideoStatus('invalid');
        setVideoError('AI verification failed');
      }
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newFiles = Array.from(files).map(f => ({
      id: Math.random().toString(36).substr(2, 9),
      name: f.name,
      status: 'verifying' as const
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const targetId = newFiles[i].id;

      try {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const base64 = event.target?.result as string;
          const verification = await verifyMedicalDocument(base64, file.type);

          setUploadedFiles(prev => prev.map(f => 
            f.id === targetId 
              ? { 
                  ...f, 
                  status: verification.valid ? 'valid' : 'invalid', 
                  typeDetected: verification.documentType,
                  error: verification.reason 
                } 
              : f
          ));
        };
        reader.readAsDataURL(file);
      } catch (err) {
        setUploadedFiles(prev => prev.map(f => f.id === targetId ? { ...f, status: 'invalid', error: 'Upload failed' } : f));
      }
    }
  };

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiContent) return;

    const newCampaign: Campaign = {
      id: Math.random().toString(36).substr(2, 9),
      title: aiContent.title,
      patientName: formData.patientName,
      medicalCondition: formData.medicalCondition,
      description: aiContent.description,
      targetAmount: Number(formData.amountNeeded),
      raisedAmount: 0,
      emergencyAdvance: formData.isEmergency ? Number(formData.amountNeeded) * 0.2 : 0,
      isEmergency: formData.isEmergency,
      hospitalName: formData.hospitalName,
      location: formData.location,
      imageUrl: aiImage || 'https://picsum.photos/seed/default/800/400',
      createdAt: new Date().toISOString(),
      donorsCount: 0,
      verifiedDocuments: formData.isEmergency ? ['Live Video Statement'] : uploadedFiles.filter(f => f.status === 'valid').map(f => f.name),
      contactNumber: formData.contactNumber,
      payoutDetails: {
        type: payoutType,
        upiId: payoutType === 'upi' ? `${formData.contactNumber}@upi` : undefined,
        accountNumber: payoutType === 'bank' ? formData.accountNumber : undefined,
        ifscCode: payoutType === 'bank' ? formData.ifscCode : undefined,
        bankName: payoutType === 'bank' ? formData.bankName : undefined,
      }
    };

    onSubmit(newCampaign);
  };

  const allDocsValid = uploadedFiles.length > 0 && uploadedFiles.every(f => f.status === 'valid');
  const isEmergencyValid = formData.isEmergency && videoStatus === 'valid';
  const payoutValid = payoutType === 'upi' ? upiStatus === 'verified' : (formData.accountNumber && formData.ifscCode);
  const canLaunch = (formData.isEmergency ? isEmergencyValid : allDocsValid) && payoutValid;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-8 font-black uppercase text-xs tracking-widest">
        <ArrowLeft className="w-4 h-4" />
        {t.backToExplore}
      </button>

      <div className="bg-white rounded-3xl p-8 md:p-12 border border-slate-200 shadow-xl">
        <div className="flex items-center gap-4 mb-10">
          <div className="p-4 bg-indigo-100 rounded-2xl">
            <Sparkles className="w-8 h-8 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter">{t.startFundraiser}</h2>
            <p className="text-slate-500 font-medium">{t.fillMedical}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-indigo-800 uppercase tracking-[0.2em] ml-2">{t.patientName}</label>
              <div className="relative">
                <input 
                  type="text" 
                  required
                  value={formData.patientName}
                  onChange={e => setFormData({ ...formData, patientName: e.target.value })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium"
                  placeholder="Full name"
                />
                <UserCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-indigo-800 uppercase tracking-[0.2em] ml-2">{t.medicalCondition}</label>
              <div className="relative">
                <input 
                  type="text" 
                  required
                  value={formData.medicalCondition}
                  onChange={e => setFormData({ ...formData, medicalCondition: e.target.value })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium"
                  placeholder="e.g. Leukemia"
                />
                <Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-indigo-800 uppercase tracking-[0.2em] ml-2">{t.hospitalName}</label>
              <div className="relative">
                <input 
                  type="text" 
                  required
                  value={formData.hospitalName}
                  onChange={e => setFormData({ ...formData, hospitalName: e.target.value })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium"
                  placeholder="Hospital"
                />
                <Hospital className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-indigo-800 uppercase tracking-[0.2em] ml-2">{t.amountNeeded}</label>
              <div className="relative">
                <input 
                  type="number" 
                  required
                  value={formData.amountNeeded}
                  onChange={e => setFormData({ ...formData, amountNeeded: e.target.value })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium"
                  placeholder="100,000"
                />
                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-indigo-800 uppercase tracking-[0.2em] ml-2">{t.location}</label>
              <div className="relative">
                <input 
                  type="text" 
                  required
                  value={formData.location}
                  onChange={e => setFormData({ ...formData, location: e.target.value })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium"
                  placeholder="City"
                />
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-indigo-800 uppercase tracking-[0.2em] ml-2">{t.contactNumber}</label>
              <div className="flex gap-2">
                <div className="relative flex-grow">
                  <input 
                    type="tel" 
                    required
                    value={formData.contactNumber}
                    onChange={e => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setFormData({ ...formData, contactNumber: val });
                        setUpiStatus('idle');
                    }}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium"
                    placeholder="10-digit number"
                  />
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                </div>
                <button 
                  type="button"
                  onClick={checkUpi}
                  disabled={upiStatus === 'checking' || formData.contactNumber.length < 10}
                  className="px-6 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 disabled:opacity-50 transition-all shadow-sm"
                >
                  {upiStatus === 'checking' ? <Loader2 className="w-4 h-4 animate-spin" /> : t.verifyUpi}
                </button>
              </div>
              
              {upiStatus === 'verified' && (
                <div className="flex items-center gap-2 text-green-600 mt-2 ml-2 animate-in slide-in-from-left-2">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{t.upiVerified} {upiHolderName && `(${upiHolderName})`}</span>
                </div>
              )}
              
              {upiStatus === 'failed' && (
                <div className="flex items-center gap-2 text-amber-600 mt-2 ml-2 animate-in slide-in-from-left-2">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{t.upiNotFound}</span>
                </div>
              )}
            </div>
          </div>

          {/* Dynamic Bank Details Section - ONLY show if UPI verification failed */}
          {payoutType === 'bank' && upiStatus === 'failed' && (
            <div className="p-8 bg-amber-50 rounded-3xl border-2 border-amber-200 space-y-6 animate-in zoom-in-95 duration-300">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-amber-100 rounded-xl">
                        <Banknote className="w-6 h-6 text-amber-700" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Manual Payout Setup</h3>
                        <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Required because no active UPI found on this number</p>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">{t.bankAccount}</label>
                        <input 
                            type="text"
                            required
                            value={formData.accountNumber}
                            onChange={e => setFormData({ ...formData, accountNumber: e.target.value.replace(/\D/g, '') })}
                            className="w-full px-4 py-4 bg-white border border-amber-100 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 font-mono"
                            placeholder="Acc No"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">{t.ifscCode}</label>
                        <input 
                            type="text"
                            required
                            value={formData.ifscCode}
                            onChange={e => setFormData({ ...formData, ifscCode: e.target.value.toUpperCase() })}
                            className="w-full px-4 py-4 bg-white border border-amber-100 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 font-mono"
                            placeholder="IFSC"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">{t.bankName}</label>
                        <input 
                            type="text"
                            required
                            value={formData.bankName}
                            onChange={e => setFormData({ ...formData, bankName: e.target.value })}
                            className="w-full px-4 py-4 bg-white border border-amber-100 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500"
                            placeholder="Bank Name"
                        />
                    </div>
                </div>
            </div>
          )}

          <div className="flex items-center gap-4 bg-rose-50 p-6 rounded-2xl border border-rose-100">
            <input 
              type="checkbox" 
              id="emergency"
              checked={formData.isEmergency}
              onChange={e => setFormData({ ...formData, isEmergency: e.target.checked })}
              className="w-6 h-6 accent-rose-500 rounded-lg"
            />
            <label htmlFor="emergency" className="cursor-pointer">
              <span className="text-sm font-black text-rose-800 uppercase tracking-wider block">{t.criticalCheck}</span>
              <span className="text-xs font-medium text-rose-600/80">{t.criticalSub}</span>
            </label>
          </div>

          {!aiContent ? (
            <button 
              type="button"
              onClick={handleGenerate}
              disabled={loading || !formData.patientName || !formData.medicalCondition || upiStatus === 'idle'}
              className="w-full py-5 bg-indigo-900 text-white rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-indigo-950 disabled:opacity-50 transition-all shadow-xl active:scale-95"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Wand2 className="w-6 h-6" />}
              {upiStatus === 'idle' ? 'Verify Contact to Continue' : (loading ? t.aiWriting : t.aiGenerate)}
            </button>
          ) : (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              {formData.isEmergency ? (
                <div className="p-8 bg-rose-50 rounded-3xl border-2 border-rose-200 space-y-6 relative overflow-hidden">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-rose-100 rounded-xl">
                      <Video className="w-6 h-6 text-rose-700" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">{t.emergencyVideoTitle}</h3>
                      <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest">{t.emergencyVideoDesc}</p>
                    </div>
                  </div>

                  <div className="bg-rose-100/50 p-4 rounded-2xl border border-rose-200 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <p className="text-xs font-bold text-rose-900 leading-relaxed">{t.fineWarning}</p>
                  </div>

                  <div className="relative aspect-video bg-black rounded-2xl overflow-hidden shadow-inner border-2 border-white">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      muted 
                      playsInline 
                      className={`w-full h-full object-cover ${videoStatus === 'recording' ? 'opacity-100' : 'opacity-30'}`}
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    
                    <div className="absolute inset-0 flex items-center justify-center">
                      {videoStatus === 'none' && (
                        <button 
                          type="button"
                          onClick={startCamera}
                          className="px-8 py-4 bg-rose-600 text-white rounded-full font-black uppercase tracking-widest flex items-center gap-3 hover:bg-rose-700 transition-all shadow-xl active:scale-95"
                        >
                          <Camera className="w-5 h-5" />
                          {t.startRecording}
                        </button>
                      )}

                      {videoStatus === 'recording' && (
                        <div className="absolute bottom-6 flex flex-col items-center gap-4">
                          <div className="flex items-center gap-2 px-3 py-1.5 bg-rose-600 text-white rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse">
                            <div className="w-2 h-2 bg-white rounded-full" />
                            LIVE RECORDING
                          </div>
                          <button 
                            type="button"
                            onClick={stopCameraAndVerify}
                            className="px-8 py-4 bg-white text-rose-600 rounded-full font-black uppercase tracking-widest flex items-center gap-3 hover:bg-slate-50 transition-all shadow-xl active:scale-95"
                          >
                            <X className="w-5 h-5" />
                            {t.stopRecording}
                          </button>
                        </div>
                      )}

                      {videoStatus === 'verifying' && (
                        <div className="flex flex-col items-center gap-3 text-white">
                          <Loader2 className="w-10 h-10 animate-spin" />
                          <p className="text-xs font-black uppercase tracking-[0.2em]">{t.verifyingVideo}</p>
                        </div>
                      )}

                      {videoStatus === 'valid' && (
                        <div className="flex flex-col items-center gap-3 text-green-400">
                          <CheckCircle className="w-12 h-12" />
                          <p className="text-xs font-black uppercase tracking-[0.2em]">{t.videoVerified}</p>
                        </div>
                      )}

                      {videoStatus === 'invalid' && (
                        <div className="flex flex-col items-center gap-3 text-rose-400 px-8 text-center">
                          <AlertCircle className="w-12 h-12" />
                          <p className="text-xs font-black uppercase tracking-[0.2em]">{t.videoInvalid}</p>
                          <p className="text-[10px] font-medium opacity-80">{videoError}</p>
                          <button 
                            type="button" 
                            onClick={() => setVideoStatus('none')}
                            className="mt-2 text-white font-black uppercase text-[10px] underline underline-offset-4"
                          >
                            Try Again
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 bg-slate-50 rounded-3xl border-2 border-slate-200 space-y-8 relative overflow-hidden">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-indigo-100 rounded-xl">
                        <ShieldCheck className="w-6 h-6 text-indigo-700" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">AI Document Trust Center</h3>
                        <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Upload matching documents for authentication</p>
                      </div>
                    </div>
                    
                    <button 
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg active:scale-95"
                    >
                      <Upload className="w-4 h-4" />
                      Upload Now
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {REQUIRED_DOCS.map((doc) => {
                      const isValidated = uploadedFiles.some(f => f.status === 'valid' && (f.typeDetected?.toLowerCase().includes(doc.id) || f.typeDetected?.toLowerCase().includes(doc.label.toLowerCase().split(' ')[0])));
                      return (
                        <div key={doc.id} className={`flex items-start gap-3 p-4 rounded-2xl border transition-all ${isValidated ? 'bg-green-50 border-green-200 shadow-sm' : 'bg-white border-slate-100'}`}>
                          <div className={`p-2 rounded-lg ${isValidated ? 'bg-green-100' : 'bg-slate-50'}`}>
                            <doc.icon className={`w-4 h-4 ${isValidated ? 'text-green-600' : 'text-slate-400'}`} />
                          </div>
                          <div>
                            <p className={`text-[10px] font-black uppercase tracking-widest ${isValidated ? 'text-green-700' : 'text-slate-600'}`}>{doc.label}</p>
                            <p className="text-[9px] font-medium text-slate-400">{doc.desc}</p>
                          </div>
                          {isValidated && <CheckCircle className="w-4 h-4 text-green-500 ml-auto shrink-0" />}
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Upload Queue & Verification</p>
                    <div className="grid grid-cols-1 gap-3">
                      {uploadedFiles.length === 0 ? (
                        <div className="py-8 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 space-y-2 bg-white/50">
                          <FileSearch className="w-8 h-8 opacity-20" />
                          <p className="text-[9px] font-black uppercase tracking-[0.2em]">Ready for document check</p>
                        </div>
                      ) : (
                        uploadedFiles.map((file) => (
                          <div 
                            key={file.id} 
                            className={`flex items-center justify-between p-4 bg-white border rounded-xl transition-all ${
                              file.status === 'valid' ? 'border-green-200' : 
                              file.status === 'invalid' ? 'border-rose-200' : 'border-slate-100'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <FileText className={`w-4 h-4 ${
                                file.status === 'valid' ? 'text-green-600' : 
                                file.status === 'invalid' ? 'text-rose-600' : 'text-slate-400'
                              }`} />
                              <div>
                                <p className="text-xs font-black text-slate-900 truncate max-w-[150px]">{file.name}</p>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  {file.status === 'verifying' && (
                                    <div className="flex items-center gap-1 text-[8px] font-black text-indigo-500 uppercase tracking-widest">
                                      <Loader2 className="w-2.5 h-2.5 animate-spin" />
                                      AI Verifying...
                                    </div>
                                  )}
                                  {file.status === 'valid' && (
                                    <div className="flex items-center gap-1 text-[8px] font-black text-green-600 uppercase tracking-widest">
                                      <CheckCircle className="w-2.5 h-2.5" />
                                      AI Confirmed: {file.typeDetected}
                                    </div>
                                  )}
                                  {file.status === 'invalid' && (
                                    <div className="flex items-center gap-1 text-[8px] font-black text-rose-600 uppercase tracking-widest">
                                      <AlertCircle className="w-2.5 h-2.5" />
                                      {file.error || 'Invalid Document'}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                            <button 
                              onClick={() => removeFile(file.id)}
                              className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <input 
                    type="file" 
                    multiple 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload}
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
              )}

              <div className="p-8 bg-indigo-50 rounded-3xl border border-indigo-100 space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="font-black text-indigo-900 flex items-center gap-2 uppercase text-xs tracking-widest">
                    <Sparkles className="w-4 h-4" /> {t.aiGeneratedContent}
                  </h3>
                  <button type="button" onClick={() => setAiContent(null)} className="text-xs text-indigo-600 font-black hover:underline uppercase tracking-widest">
                    {t.editDetails}
                  </button>
                </div>
                
                {aiImage && (
                  <img src={aiImage} alt="Preview" className="w-full h-56 object-cover rounded-2xl shadow-inner border border-white" />
                )}
                
                <div>
                  <label className="text-[10px] font-black text-indigo-400 uppercase tracking-wider block mb-2">{t.suggestedTitle}</label>
                  <p className="text-2xl font-black text-slate-900 tracking-tighter">{aiContent.title}</p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-indigo-400 uppercase tracking-wider block mb-2">{t.storyDescription}</label>
                  <p className="text-sm text-slate-700 leading-relaxed font-medium italic">"{aiContent.description}"</p>
                </div>
              </div>

              {schemes.length > 0 && (
                <div className="space-y-6">
                   <div className="flex items-center gap-3">
                      <div className="p-2 bg-amber-100 rounded-lg">
                        <IndianRupee className="w-5 h-5 text-amber-700" />
                      </div>
                      <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">{t.aiSchemes}</h3>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {schemes.map((scheme, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:border-indigo-200 transition-colors">
                          <h4 className="font-black text-indigo-900 text-sm mb-2">{scheme.name}</h4>
                          <p className="text-xs text-slate-600 mb-4 line-clamp-3">{scheme.description}</p>
                          <a 
                            href={scheme.applyLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-800"
                          >
                            {t.visitOfficial} <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ))}
                   </div>
                </div>
              )}

              <button 
                type="submit"
                disabled={!canLaunch}
                className={`w-full py-5 text-white rounded-2xl font-black text-xl transition-all shadow-xl active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed ${formData.isEmergency ? 'bg-rose-600 hover:bg-rose-700' : 'bg-slate-900 hover:bg-slate-800'}`}
              >
                {canLaunch ? t.launchNow : (!payoutValid ? 'Verify Payout Details to Launch' : (formData.isEmergency ? 'Record & Verify Video to Launch' : 'Verify All Documents to Launch'))}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default CreateCampaign;
