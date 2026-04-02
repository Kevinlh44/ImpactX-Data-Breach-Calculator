import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldAlert, 
  Database, 
  CreditCard, 
  Stethoscope, 
  Lightbulb, 
  Users, 
  ChevronRight, 
  ChevronLeft,
  Activity,
  Lock,
  FileText,
  BarChart as BarChartIcon,
  Clock,
  RotateCcw,
  Plus,
  Radar,
  CircleDollarSign,
  Banknote,
  X as CloseIcon,
  Info,
  Globe,
  MapPin,
  Flame,
  Search as SearchIcon
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Radar as RechartsRadar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import { CyberBackground } from './components/CyberBackground';
import { calculateImpact, CalculationInput, CalculationResult, DataType, Industry, SecurityMeasures, Region } from './utils/calculatorCore';

// --- Sub-components ---

const HeroSection = ({ onStart }: { onStart: () => void }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0, y: -50 }}
    className="flex flex-col items-center justify-center min-h-[90vh] text-center px-4"
  >
    <div className="relative w-full max-w-sm h-48 flex items-center justify-center mb-8">
      <div className="absolute inset-0 bg-primary/20 blur-[80px] rounded-full" />
      <motion.div
        animate={{ rotateY: [0, 360], y: [0, -15, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute z-20"
      >
        <CircleDollarSign size={100} className="text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.8)] fill-primary/20" strokeWidth={1} />
      </motion.div>

      {[
        { Icon: Banknote, size: 60, delay: 0, x: -80, y: 30, rotation: -15, duration: 4 },
        { Icon: Banknote, size: 50, delay: 1, x: 80, y: -20, rotation: 25, duration: 5 },
        { Icon: CircleDollarSign, size: 40, delay: 2, x: 50, y: 60, rotation: 10, duration: 3 },
        { Icon: CircleDollarSign, size: 45, delay: 0.5, x: -60, y: -40, rotation: -20, duration: 4.5 },
      ].map((item, i) => (
        <motion.div
          key={i}
          animate={{ 
            y: [item.y, item.y - 20, item.y], 
            rotate: [item.rotation, item.rotation + 10, item.rotation],
            rotateY: [0, 360]
          }}
          transition={{ duration: item.duration, delay: item.delay, repeat: Infinity, ease: "easeInOut" }}
          className="absolute z-10"
          style={{ x: item.x }}
        >
          <item.Icon size={item.size} className="text-primary opacity-80 drop-shadow-[0_0_15px_rgba(255,107,0,0.5)]" />
        </motion.div>
      ))}
    </div>
    
    <h1 className="text-6xl md:text-8xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40 mb-4 h-[1.1em] leading-normal py-2 overflow-visible tracking-tight">
      IMPACT <span className="text-primary drop-shadow-[0_0_15px_rgba(255,107,0,0.6)]">X</span>
    </h1>
    <p className="text-xl md:text-2xl text-white max-w-2xl mb-4 font-bold tracking-wide">
      Every breach has a price. Calculate yours.
    </p>
    <p className="text-xs text-slate-600 mb-12 max-w-lg font-medium">
      *Calculations are powered by the IBM 2023 Cost of Data Breach Report methodology.
    </p>

    <motion.div 
      className="flex flex-col items-center gap-4"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.5 }}
    >
      <button 
        onClick={onStart}
        className="cyber-button px-12 py-4 bg-primary text-background font-bold text-lg rounded-full hover:shadow-[0_0_30px_rgba(255,42,77,0.4)] transition-all hover:scale-105"
      >
        CALCULATE RISK
      </button>
      <div className="flex gap-8 mt-8 text-slate-500 uppercase text-xs tracking-[0.2em] font-semibold">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-lg">$4.45M</span>
          <span>Avg. Global Cost</span>
        </div>
        <div className="w-[1px] bg-white/10" />
        <div className="flex flex-col gap-1">
          <span className="text-secondary text-lg">204 Days</span>
          <span>Avg. Detection</span>
        </div>
      </div>
    </motion.div>
  </motion.div>
);

// --- Main App Component ---

export default function App() {
  const [view, setView] = useState<'hero' | 'form' | 'results'>('hero');
  const [step, setStep] = useState(0);
  const [selectedDetail, setSelectedDetail] = useState<'direct' | 'regulatory' | 'timeline' | 'profile' | null>(null);
  const [region, setRegion] = useState<Region>('Global');
  const [exchangeRate, setExchangeRate] = useState(83.3);

  useEffect(() => {
    fetch('https://open.er-api.com/v6/latest/USD')
      .then(res => res.json())
      .then(data => {
        if (data.rates && data.rates.INR) {
          setExchangeRate(data.rates.INR);
        }
      })
      .catch(err => console.error("Exchange fetch failed", err));
  }, []);

  const formatCurrency = (amount: number, dense = false) => {
    const value = region === 'India' ? amount * exchangeRate : amount;
    const symbol = region === 'India' ? '₹' : '$';
    
    if (region === 'India') {
      if (value >= 10000000) return `${symbol}${(value / 10000000).toFixed(2)}${dense ? 'Cr' : ' Crores'}`;
      if (value >= 100000) return `${symbol}${(value / 100000).toFixed(2)}${dense ? 'L' : ' Lakhs'}`;
      return `${symbol}${value.toLocaleString('en-IN')}`;
    }
    
    if (value >= 1000000) return `${symbol}${(value / 1000000).toFixed(2)}M`;
    return `${symbol}${(value / 1000).toFixed(0)}K`;
  };

  const [formData, setFormData] = useState<CalculationInput>({
    dataTypes: [],
    recordCount: 50000,
    industry: 'Technology',
    securityMeasures: {
      encryption: false,
      mfa: false,
      training: false,
      irPlan: false,
      audits: false,
      siem: false,
    },
    annualRevenue: undefined,
    region: 'Global'
  });

  useEffect(() => {
    setFormData(prev => ({ ...prev, region }));
  }, [region]);
  const [results, setResults] = useState<CalculationResult | null>(null);

  const handleCalculate = () => {
    const res = calculateImpact(formData);
    setResults(res);
    setView('results');
  };

  const toggleDataType = (type: DataType) => {
    setFormData(prev => ({
      ...prev,
      dataTypes: prev.dataTypes.includes(type) 
        ? prev.dataTypes.filter(t => t !== type)
        : [...prev.dataTypes, type]
    }));
  };

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
    else handleCalculate();
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
    else setView('hero');
  };

  const getImpactColor = (cost: number) => {
    if (cost < 20000000) return { text: 'text-emerald-500', shadow: 'drop-shadow-[0_0_40px_rgba(16,185,129,0.4)]' };
    if (cost < 60000000) return { text: 'text-yellow-500', shadow: 'drop-shadow-[0_0_40px_rgba(234,179,8,0.4)]' };
    return { text: 'text-red-500', shadow: 'drop-shadow-[0_0_40px_rgba(239,68,68,0.5)]' };
  };

  // Generate Radar Data for the Risk Profile
  const radarData = results ? [
    { subject: 'Sensitivity', A: (formData.dataTypes.length / 5) * 100, fullMark: 100 },
    { subject: 'Industry', A: results.totalCost > 50000000 ? 98 : 65, fullMark: 100 },
    { subject: 'Maturity', A: (Object.values(formData.securityMeasures).filter(v => v).length / 6) * 100, fullMark: 100 },
    { subject: 'Regs', A: region === 'India' ? 88 : 95, fullMark: 100 },
    { subject: 'Scale', A: Math.min(100, (formData.recordCount / 1000000) * 100), fullMark: 100 },
  ] : [];

  return (
    <div className="min-h-screen text-slate-100 relative font-sans">
      <CyberBackground />
      
      <main className="max-w-7xl mx-auto pt-20 pb-40 px-4">
        <AnimatePresence mode="wait">
          {view === 'hero' && (
            <HeroSection key="hero" onStart={() => setView('form')} />
          )}

          {view === 'form' && (
            <motion.div 
              key="form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-3xl mx-auto"
            >
              <div className="flex gap-2 mb-12">
                 {[0, 1, 2, 3, 4].map((s) => (
                   <div key={s} className="flex-1 h-1 rounded-full overflow-hidden bg-white/10">
                     <motion.div 
                       initial={false}
                       animate={{ width: step >= s ? '100%' : '0%' }}
                       className="h-full bg-primary shadow-[0_0_10px_rgba(255,107,0,0.5)]"
                     />
                   </div>
                 ))}
              </div>
              
              <div className="glass-card p-8 md:p-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Activity size={100} />
                </div>

                <AnimatePresence mode="wait">
                  {step === 0 && (
                    <motion.div key="st0">
                      <h2 className="text-3xl font-bold mb-2">Regional Framework</h2>
                      <p className="text-slate-400 mb-8">Select the regulatory and currency environment for analysis.</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[{ id: 'Global', label: 'Global / US Strategy', icon: Globe, desc: 'USD ($), GDPR, CCPA/HIPAA Standards' }, { id: 'India', label: 'India Strategic', icon: MapPin, desc: 'INR (₹), DPDP Act 2023 Standards' }].map((opt) => (
                          <button key={opt.id} onClick={() => setRegion(opt.id as Region)} className={`flex flex-col gap-4 p-6 rounded-xl border text-left transition-all ${region === opt.id ? 'bg-primary/10 border-primary shadow-[0_0_20px_rgba(255,107,0,0.2)]' : 'bg-white/[0.02] border-white/10 hover:border-white/20'}`}>
                            <div className={`p-3 rounded-lg w-fit ${region === opt.id ? 'bg-primary text-black' : 'bg-white/5 text-slate-400'}`}><opt.icon size={24} /></div>
                            <div><div className="font-bold text-lg mb-1">{opt.label}</div><div className="text-xs text-slate-500 leading-relaxed font-medium">{opt.desc}</div></div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {step === 1 && (
                    <motion.div key="st1">
                      <h2 className="text-3xl font-bold mb-2">Compromised Data</h2>
                      <p className="text-slate-400 mb-8">What types of records were exposed in the breach?</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { id: 'PII', icon: <Users />, label: 'PII (Identifiable)', desc: 'SSNs, Names, Addresses' },
                          { id: 'Health', icon: <Stethoscope />, label: 'PHI (Health)', desc: 'Medical records & logs' },
                          { id: 'Financial', icon: <CreditCard />, label: 'Financial', desc: 'PCI & Banking data' },
                          { id: 'IP', icon: <Lightbulb />, label: 'IP (Intellectual)', desc: 'Trade secrets & R&D' },
                          { id: 'Customer', icon: <Database />, label: 'Customer', desc: 'Buying habits & CRM' },
                        ].map((item) => (
                          <button key={item.id} onClick={() => toggleDataType(item.id as DataType)} className={`flex items-start gap-4 p-4 rounded-xl border transition-all text-left ${formData.dataTypes.includes(item.id as DataType) ? 'bg-primary/5 border-primary/50 shadow-[0_0_20px_rgba(255,107,0,0.15)] text-white' : 'bg-white/[0.02] border-white/5 hover:border-white/20 text-slate-400'}`}>
                            <div className={`${formData.dataTypes.includes(item.id as DataType) ? 'text-primary' : 'text-slate-400'}`}>{item.icon}</div>
                            <div><div className="font-bold">{item.label}</div><div className="text-xs text-slate-500">{item.desc}</div></div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div key="st2">
                      <h2 className="text-3xl font-bold mb-2">Breach Scale</h2>
                      <p className="text-slate-400 mb-12">How many records were affected?</p>
                      <div className="space-y-12">
                        <div className="relative h-2 bg-white/10 rounded-full">
                          <motion.div className="absolute inset-y-0 left-0 bg-primary rounded-full shadow-[0_0_15px_rgba(255,107,0,0.6)]" style={{ width: `${Math.min(100, (formData.recordCount / 1000000) * 100)}%` }} />
                          <input type="range" min="1000" max="1000000" step="1000" value={formData.recordCount} onChange={(e) => setFormData(prev => ({ ...prev, recordCount: parseInt(e.target.value) }))} className="absolute inset-0 w-full opacity-0 cursor-pointer" />
                        </div>
                        <div className="flex justify-between items-end">
                          <div className="text-5xl font-bold font-display text-primary">{formData.recordCount.toLocaleString()}<span className="text-lg text-slate-500 ml-2">Records</span></div>
                          <div className="flex gap-2">
                             {[1000, 50000, 100000, 500000].map(val => (
                               <button key={val} onClick={() => setFormData(prev => ({ ...prev, recordCount: val }))} className="px-3 py-1 text-xs border border-white/10 rounded hover:border-primary transition-colors">{val >= 1000000 ? (val/1000000).toFixed(0)+'M' : (val/1000).toFixed(0)+'K'}</button>
                             ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div key="st3">
                      <h2 className="text-3xl font-bold mb-2">Industry & Revenue</h2>
                      <p className="text-slate-400 mb-8">Targeted market sector and optional scale.</p>
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm text-slate-500 mb-2 uppercase tracking-widest font-bold">Industry Sector</label>
                          <select value={formData.industry} onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value as Industry }))} className="w-full bg-white/[0.05] border border-white/10 rounded-xl p-4 focus:border-primary outline-none transition-all">
                            {['Healthcare', 'Finance', 'Technology', 'Retail', 'Government', 'Education', 'Manufacturing', 'Other'].map(opt => (
                              <option key={opt} value={opt} className="bg-slate-900 text-white">{opt}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm text-slate-500 mb-2 uppercase tracking-widest font-bold">Annual Revenue (Optional)</label>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">{region === 'India' ? '₹' : '$'}</span>
                            <input type="number" placeholder={region === 'India' ? "Revenue in Crores" : "Estimated annual revenue"} value={formData.annualRevenue || ''} onChange={(e) => setFormData(prev => ({ ...prev, annualRevenue: e.target.value ? parseInt(e.target.value) : undefined }))} className="w-full bg-white/[0.05] border border-white/10 rounded-xl p-4 pl-8 focus:border-primary outline-none transition-all" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {step === 4 && (
                    <motion.div key="st4">
                      <h2 className="text-3xl font-bold mb-2">Security Maturity</h2>
                      <p className="text-slate-400 mb-8">Which operational safeguards are in place?</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[{ id: 'encryption', label: 'Encryption at Rest' }, { id: 'mfa', label: 'Multi-Factor Auth' }, { id: 'training', label: 'Staff Training' }, { id: 'irPlan', label: 'Incident Response' }, { id: 'audits', label: 'Regular Audits' }, { id: 'siem', label: 'SIEM Monitoring' }].map((item) => (
                          <button key={item.id} onClick={() => setFormData(prev => ({ ...prev, securityMeasures: { ...prev.securityMeasures, [item.id]: !prev.securityMeasures[item.id as keyof SecurityMeasures] } }))} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${formData.securityMeasures[item.id as keyof SecurityMeasures] ? 'bg-primary/5 border-primary/50 text-white' : 'bg-white/[0.02] border-white/5 text-slate-400'}`}>
                            <span className="font-bold">{item.label}</span>
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${formData.securityMeasures[item.id as keyof SecurityMeasures] ? 'border-primary bg-primary' : 'border-white/10'}`}>{formData.securityMeasures[item.id as keyof SecurityMeasures] && <Plus size={16} className="text-black rotate-45" />}</div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex gap-4 mt-12">
                   <button onClick={handleBack} className="flex-1 flex items-center justify-center gap-2 p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 font-bold uppercase tracking-widest text-xs"><ChevronLeft size={20} />Back</button>
                   <button onClick={handleNext} className="flex-[2] flex items-center justify-center gap-2 p-4 bg-primary text-black font-black uppercase tracking-widest text-sm rounded-xl transition-all hover:shadow-[0_0_20px_rgba(255,107,0,0.4)] hover:scale-[1.02]">{step === 4 ? 'GENERATE ANALYSIS' : 'Continue'}{step !== 4 && <ChevronRight size={20} />}</button>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'results' && results && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              <div className="glass-card p-12 text-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-[100px]" />
                <div className="relative z-10">
                  <h2 className={`text-sm font-bold ${getImpactColor(results.totalCost).text} tracking-[0.3em] uppercase mb-4 transition-colors duration-500`}>Total Estimated Impact</h2>
                  <div className={`text-7xl md:text-9xl font-bold font-display mb-2 ${getImpactColor(results.totalCost).shadow} transition-all duration-500`}>
                    <motion.span 
                      className="text-white"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                    >
                      {formatCurrency(results.totalCost)}
                    </motion.span>
                  </div>
                  <p className="text-slate-400 font-medium">Confidence Interval: {formatCurrency(results.costRange[0])} - {formatCurrency(results.costRange[1])}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setSelectedDetail('direct')}
                  className="glass-card p-6 cursor-pointer group relative overflow-hidden"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <BarChartIcon className="text-primary" />
                    <h3 className="font-bold text-xl uppercase tracking-tighter">Direct Costs</h3>
                  </div>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Forensics', value: results.breakdown.directCosts.forensics },
                        { name: 'Legal', value: results.breakdown.directCosts.legal },
                        { name: 'Notify', value: results.breakdown.directCosts.notification },
                      ]} layout="vertical">
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={80} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
                        <Bar dataKey="value" fill="#FF6B00" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4 text-[10px] text-slate-500 font-bold tracking-widest uppercase">Tap for deep analysis</div>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setSelectedDetail('regulatory')}
                  className="glass-card p-6 cursor-pointer group"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <ShieldAlert className="text-secondary" />
                    <h3 className="font-bold text-xl uppercase tracking-tighter">Regulatory</h3>
                  </div>
                  <div className="space-y-3">
                    {[
                      { label: region === 'India' ? 'DPDP (Safeguards)' : 'GDPR', val: results.breakdown.regulatoryFines.primary },
                      { label: region === 'India' ? 'DPDP (Notice)' : 'CCPA', val: results.breakdown.regulatoryFines.secondary },
                      { label: region === 'India' ? 'GDPR (Global)' : 'HIPAA', val: results.breakdown.regulatoryFines.gdpr },
                    ].map(item => (
                      <div key={item.label} className="p-2 px-3 bg-white/[0.03] rounded-lg border border-white/5 flex justify-between items-center">
                        <span className="text-slate-400 text-[10px] font-bold uppercase">{item.label}</span>
                        <span className="text-secondary text-sm font-black">{formatCurrency(item.val, true)}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setSelectedDetail('timeline')}
                  className="glass-card p-6 cursor-pointer group"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <Clock className="text-slate-400" />
                    <h3 className="font-bold text-xl uppercase tracking-tighter">Timeline</h3>
                  </div>
                   <div className="space-y-4">
                      <div className="relative h-6 flex items-center">
                         <div className="absolute inset-x-0 h-[2px] bg-white/10" />
                         <div className="relative w-full flex justify-between">
                            <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
                            <div className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_rgba(255,107,0,0.8)]" />
                            <div className="w-2 h-2 rounded-full bg-primary" />
                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                         </div>
                      </div>
                      <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                         <div className="text-white">{results.recoveryTimeline.detection}d Detect</div>
                         <div className="text-white">{results.recoveryTimeline.containment}d Contain</div>
                      </div>
                      <div className="p-3 bg-white/[0.02] rounded-lg border border-white/5 mt-2">
                        <span className="text-[10px] text-slate-500 uppercase block mb-1">Full recovery window</span>
                        <span className="text-lg font-black text-white">{results.recoveryTimeline.fullRecovery}</span>
                      </div>
                   </div>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setSelectedDetail('profile')}
                  className="glass-card p-6 cursor-pointer group"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <Radar className="text-primary" />
                    <h3 className="font-bold text-xl uppercase tracking-tighter">Risk Profile</h3>
                  </div>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="rgba(255,255,255,0.05)" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 8, fontWeight: 'bold' }} />
                        <RechartsRadar dataKey="A" stroke="#FF6B00" fill="#FF6B00" fillOpacity={0.5} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>
              </div>

              <div className="flex justify-center gap-4 pt-12">
                <button onClick={() => { setView('hero'); setStep(0); }} className="px-8 py-4 bg-primary text-black font-black uppercase tracking-widest text-sm rounded-xl hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,107,0,0.3)]">RECALCULATE IMPACT</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {selectedDetail && results && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedDetail(null)} className="absolute inset-0 bg-black/95 backdrop-blur-2xl" />
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto glass-card border-white/20 p-8 md:p-12 shadow-2xl">
                <button onClick={() => setSelectedDetail(null)} className="absolute top-6 right-6 p-3 hover:bg-white/10 rounded-full transition-all text-slate-400 hover:text-white"><CloseIcon size={24} /></button>
                
                {selectedDetail === 'direct' && (
                  <div className="space-y-8">
                     <h2 className="text-3xl font-bold flex items-center gap-4"><BarChartIcon className="text-primary" /> Direct Financial Costs</h2>
                     <div className="h-80 w-full bg-white/[0.02] rounded-2xl p-6 border border-white/5">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={[
                            { name: 'Forensics', value: results.breakdown.directCosts.forensics },
                            { name: 'Legal', value: results.breakdown.directCosts.legal },
                            { name: 'Notify', value: results.breakdown.directCosts.notification },
                            { name: 'Monitor', value: results.breakdown.directCosts.monitoring },
                            { name: 'PR', value: results.breakdown.directCosts.pr },
                          ]}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,107,0,0.05)" />
                            <XAxis dataKey="name" stroke="#64748b" />
                            <YAxis stroke="#64748b" width={80} tick={{ fontWeight: 'bold' }} tickFormatter={(v) => formatCurrency(v, true)} />
                            <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #FF6B00' }} formatter={(v: number) => [formatCurrency(v), 'Cost']} />
                            <Bar dataKey="value" fill="#FF6B00" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                     </div>
                  </div>
                )}

                {selectedDetail === 'regulatory' && (
                  <div className="space-y-8">
                    <h2 className="text-3xl font-bold flex items-center gap-4"><ShieldAlert className="text-secondary" /> {region === 'India' ? 'Indian Regulatory Compliance' : 'Regulatory Exposure'}</h2>
                    <div className="grid grid-cols-1 gap-4">
                      {[
                        { name: region === 'India' ? 'DPDP (Safeguards Failure)' : 'GDPR (EU Data)', cost: results.breakdown.regulatoryFines.primary, desc: region === 'India' ? 'Failure to take reasonable security safeguards to prevent personal data breach. Max ₹250 Cr.' : 'General Data Protection Regulation enforcement for non-compliance with processing standards.' },
                        { name: region === 'India' ? 'DPDP (Notification Failure)' : 'CCPA (California)', cost: results.breakdown.regulatoryFines.secondary, desc: region === 'India' ? 'Failure to notify the Board and affected data principals about a breach. Max ₹200 Cr.' : 'California Consumer Privacy Act fines for failing to maintain reasonable security.' },
                        { name: region === 'India' ? 'GDPR (Global Exposure)' : 'HIPAA / PHI', cost: results.breakdown.regulatoryFines.gdpr, desc: region === 'India' ? 'Global regulatory drag for cross-border data fiduciaries operating under international standards.' : 'Health Insurance Portability and Accountability Act penalties for protected health data exposure.' },
                      ].map(fine => (
                        <div key={fine.name} className="p-6 bg-white/[0.03] rounded-2xl border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-colors hover:border-secondary/30">
                          <div><span className="font-bold text-xl block mb-1">{fine.name}</span><p className="text-slate-500 text-xs max-w-md">{fine.desc}</p></div>
                          <span className="text-3xl font-black text-secondary">{formatCurrency(fine.cost)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedDetail === 'timeline' && (
                  <div className="space-y-12">
                    <div className="flex items-center gap-4">
                      <div className="p-4 bg-primary/20 rounded-2xl"><Clock size={32} className="text-primary" /></div>
                      <div><h2 className="text-3xl font-bold">Resilience & Recovery Timeline</h2><p className="text-slate-400">Chronological flow from entry to restoration.</p></div>
                    </div>
                    <div className="relative py-20 px-6">
                       <div className="absolute top-[60%] left-0 w-full h-[2px] bg-white/10 -translate-y-1/2" />
                       <div className="flex justify-between relative">
                          {[
                            { label: 'Detection', days: results.recoveryTimeline.detection, color: 'bg-red-500', Icon: Activity },
                            { label: 'Containment', days: results.recoveryTimeline.containment, color: 'bg-secondary', Icon: ShieldAlert },
                            { label: 'Investigation', days: results.recoveryTimeline.investigation, color: 'bg-primary', Icon: SearchIcon },
                            { label: 'Recovery', days: results.recoveryTimeline.fullRecovery, color: 'bg-emerald-500', Icon: RotateCcw },
                          ].map((item, i) => (
                            <div key={i} className="flex flex-col items-center gap-4 z-10 w-1/4">
                               <motion.div 
                                 initial={{ y: 0 }} 
                                 animate={{ y: -45 }} 
                                 className={`p-5 rounded-full shadow-[0_0_20px_rgba(0,0,0,0.5)] ${item.color} text-white relative`}
                               >
                                  <item.Icon size={28} />
                                  <div className="absolute -bottom-[52px] left-1/2 -translate-x-1/2 w-3 h-3 rounded-full border-2 border-slate-900 bg-white z-20" />
                               </motion.div>
                               <div className="text-center mt-2">
                                  <div className="text-[10px] font-black uppercase text-slate-500 mb-1">{item.label}</div>
                                  <div className="font-display text-white font-bold text-lg">{typeof item.days === 'number' ? `${item.days} Days` : item.days}</div>
                               </div>
                            </div>
                          ))}
                       </div>
                    </div>
                  </div>
                )}

                {selectedDetail === 'profile' && (
                  <div className="space-y-12">
                     <div className="flex items-center gap-4">
                        <div className="p-4 bg-primary/20 rounded-2xl"><Radar size={32} className="text-primary" /></div>
                        <div><h2 className="text-3xl font-bold">Risk Vector Analysis</h2><p className="text-slate-400">A multidimensional view of your breach exposure areas.</p></div>
                     </div>
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="h-96 w-full glass-card p-8">
                           <ResponsiveContainer width="100%" height="100%">
                              <RadarChart data={radarData}>
                                 <PolarGrid stroke="rgba(255,255,255,0.1)" />
                                 <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }} />
                                 <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                 <RechartsRadar dataKey="A" stroke="#FF6B00" fill="#FF6B00" fillOpacity={0.6} />
                              </RadarChart>
                           </ResponsiveContainer>
                        </div>
                        <div className="space-y-6">
                           {[
                             { label: 'Sensitivity', val: radarData[0].A, desc: 'High scores indicate dense exposure of unique, high-value personal/financial identifiers.' },
                             { label: 'Maturity', val: radarData[2].A, desc: 'Operational hardening effectiveness based on implemented technical controls.' },
                             { label: 'Regulatory', val: radarData[3].A, desc: 'Compliance difficulty and penalty risk according to selected legal frameworks.' }
                           ].map(v => (
                             <div key={v.label} className="p-5 bg-white/[0.02] rounded-2xl border border-white/5">
                                <div className="flex justify-between items-center mb-2">
                                   <span className="font-black uppercase tracking-widest text-xs text-primary">{v.label}</span>
                                   <span className="text-xl font-black">{v.val.toFixed(0)}%</span>
                                </div>
                                <p className="text-slate-500 text-xs leading-relaxed">{v.desc}</p>
                             </div>
                           ))}
                        </div>
                     </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>

      <footer className="fixed bottom-0 w-full p-8 flex justify-between items-center text-[10px] uppercase tracking-widest text-slate-600 pointer-events-none">
        <div className="flex gap-4"><span>Precision Analysis v1.0</span><span>© 2026 Impact X</span></div>
        <div className="flex gap-4 items-center"><div className="w-2 h-2 rounded-full bg-primary animate-pulse" /><span>System Online</span></div>
      </footer>
    </div>
  );
}
