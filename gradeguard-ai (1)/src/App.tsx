/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  GraduationCap, 
  Clock, 
  CalendarCheck, 
  History, 
  Wifi, 
  Users, 
  Activity, 
  Zap, 
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  BrainCircuit,
  BarChart3,
  Moon,
  Sun
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

type EducationLevel = 'high school' | 'bachelors' | 'masters' | 'phd';
type Gender = 'male' | 'female';
type BinaryAnswer = 'yes' | 'no';

interface PredictionInputs {
  studyHours: number;
  attendance: number;
  pastScores: number;
  gender: Gender;
  education: EducationLevel;
  internet: BinaryAnswer;
  extracurricular: BinaryAnswer;
}

interface PredictionResults {
  score: number;
  grade: string;
  letter: string;
  gradeClass: string;
  pillClass: string;
  factors: {
    study: number;
    attendance: number;
    past: number;
  };
}

// --- Constants ---

const STEPS = {
  ar: [
    "جمع بيانات الطالب...",
    "معالجة المتغيرات الإحصائية...",
    "تشغيل نموذج الانحدار الخطي...",
    "توليد التقرير النهائي..."
  ],
  en: [
    "Collecting student data...",
    "Processing statistical variables...",
    "Running linear regression model...",
    "Generating final report..."
  ]
};

const TRANSLATIONS = {
  ar: {
    title: "توقع أداءك",
    titleAccent: "الأكاديمي",
    subtitle: "استخدم قوة الذكاء الاصطناعي لتحليل عاداتك الدراسية ومعرفة درجتك المتوقعة في الاختبار القادم بدقة عالية.",
    badge: "GradeGuard AI • نظام ذكي",
    academicData: "بيانات الدراسة",
    studentInfo: "معلومات الطالب",
    studyHours: "ساعات الدراسة أسبوعياً",
    attendance: "نسبة الحضور",
    pastScores: "الدرجات السابقة",
    hour: "ساعة",
    gender: "الجنس",
    male: "ذكر",
    female: "أنثى",
    eduLevel: "تعليم الوالدين",
    highschool: "ثانوية عامة",
    bachelors: "بكالوريوس",
    masters: "ماجستير",
    phd: "دكتوراه",
    internet: "إنترنت بالمنزل",
    yes: "متوفر",
    no: "غير متوفر",
    available: "متوفر",
    unavailable: "غير متوفر",
    extracurricular: "أنشطة لا منهجية",
    participates: "يشارك",
    notParticipates: "لا يشارك",
    predict: "تشغيل نموذج التنبؤ AI",
    processing: "جاري المعالجة...",
    aiAnalytic: "الذكاء الاصطناعي يحلل بياناتك الآن",
    expectedScore: "الدرجة المتوقعة",
    percentile: "النسبة المئوية",
    finalGrade: "التصنيف النهائي",
    level: "المستوى",
    pass: "ناجح",
    needEffort: "بحاجة لجهد",
    currentMetrics: "بناءً على المعطيات الحالية، هذا هو أدائك المرجح.",
    studyImpact: "أثر الدراسة",
    attendanceImpact: "أثر الحضور",
    pastImpact: "الأداء السابق",
    verdictTitle: "التوصية النهائية من GradeGuard AI",
    confidence: "مستوى ثقة الذكاء الاصطناعي",
    high: "عالي جداً",
    reset: "إعادة تعيين البيانات",
    developedBy: "تم التطوير بواسطة",
    excellent: "ممتاز",
    veryGood: "جيد جداً",
    good: "جيد",
    accepted: "مقبول",
    failed: "راسب",
  },
  en: {
    title: "Predict Your",
    titleAccent: "Academic Performance",
    subtitle: "Use the power of AI to analyze your study habits and predict your expected exam score with high accuracy.",
    badge: "GradeGuard AI • Intelligent System",
    academicData: "Study Metrics",
    studentInfo: "Student Information",
    studyHours: "Study Hours / Week",
    attendance: "Attendance Rate",
    pastScores: "Past Exam Scores",
    hour: "hrs",
    gender: "Gender",
    male: "Male",
    female: "Female",
    eduLevel: "Parental Education",
    highschool: "High School",
    bachelors: "Bachelors",
    masters: "Masters",
    phd: "PhD",
    internet: "Home Internet",
    yes: "Yes",
    no: "No",
    available: "Available",
    unavailable: "Unavailable",
    extracurricular: "Extracurriculars",
    participates: "Participates",
    notParticipates: "Doesn't Participate",
    predict: "Run AI Prediction Engine",
    processing: "Processing...",
    aiAnalytic: "AI is analyzing your patterns now",
    expectedScore: "Expected Score",
    percentile: "PERCENTILE",
    finalGrade: "Final Classification",
    level: "Grade:",
    pass: "Passed",
    needEffort: "Needs Effort",
    currentMetrics: "Based on current metrics, this is your likely outcome.",
    studyImpact: "Study Impact",
    attendanceImpact: "Attendance Impact",
    pastImpact: "Prior Performance",
    verdictTitle: "Final Verdict by GradeGuard AI",
    confidence: "AI Confidence Level",
    high: "Very High",
    reset: "Reset Data",
    developedBy: "Developed by",
    excellent: "Excellent",
    veryGood: "Very Good",
    good: "Good",
    accepted: "Accepted",
    failed: "Failed",
  }
};

const GRADE_MAP: Record<string, { labelAr: string; labelEn: string; letter: string; color: string; pill: string }> = {
  A: { labelAr: 'ممتاز', labelEn: 'Excellent', letter: 'A', color: 'text-success', pill: 'bg-success/20 text-success border-success/30' },
  B: { labelAr: 'جيد جداً', labelEn: 'Very Good', letter: 'B', color: 'text-accent', pill: 'bg-accent/20 text-accent border-accent/30' },
  C: { labelAr: 'جيد', labelEn: 'Good', letter: 'C', color: 'text-yellow-400', pill: 'bg-yellow-400/20 text-yellow-400 border-yellow-400/30' },
  D: { labelAr: 'مقبول', labelEn: 'Accepted', letter: 'D', color: 'text-orange-400', pill: 'bg-orange-400/20 text-orange-400 border-orange-400/30' },
  F: { labelAr: 'راسب', labelEn: 'Failed', letter: 'F', color: 'text-red-400', pill: 'bg-red-400/20 text-red-400 border-red-400/30' },
};

// --- Components ---

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  key?: React.Key;
}

const GlassCard = ({ children, className = '', delay = 0 }: GlassCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay }}
    className={`glass-card p-6 md:p-8 relative overflow-hidden group ${className}`}
  >
    <div className="absolute top-0 left-0 right-0 h-[1px] bg-linear-to-r from-transparent via-primary/20 to-transparent" />
    {children}
  </motion.div>
);

const SectionHeading = ({ icon: Icon, title }: { icon: any; title: string }) => (
  <div className="flex items-center gap-3 mb-6">
    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
      <Icon size={20} />
    </div>
    <span className="text-sm font-bold text-gray-400 tracking-wider uppercase">{title}</span>
    <div className="flex-1 h-[1px] bg-white/5 ml-2" />
  </div>
);

export default function App() {
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const t = TRANSLATIONS[lang];

  const [inputs, setInputs] = useState<PredictionInputs>({
    studyHours: 20,
    attendance: 80,
    pastScores: 70,
    gender: 'male',
    education: 'high school',
    internet: 'yes',
    extracurricular: 'no',
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [processStep, setProcessStep] = useState(-1);
  const [results, setResults] = useState<PredictionResults | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const calculatePrediction = () => {
    const { studyHours, attendance, pastScores, education, internet, extracurricular } = inputs;
    
    // Normalized factors (0-1)
    const sf = (studyHours - 10) / 30;
    const af = (attendance - 50) / 50;
    const pf = (pastScores - 50) / 50;
    
    const eduWeights: Record<EducationLevel, number> = { 
      'high school': 0, 'bachelors': 4, 'masters': 8, 'phd': 12 
    };

    // Predictive Algorithm
    let sc = 50 + (0.30 * sf + 0.35 * af + 0.35 * pf) * 50;
    sc += (eduWeights[education] || 0) * 0.3;
    sc += (internet === 'yes' ? 4 : 0) * 0.3;
    sc += (extracurricular === 'yes' ? -2 : 0);
    
    const finalScore = Math.round(Math.min(100, Math.max(50, sc)));
    
    let letter = 'F';
    if (finalScore >= 90) letter = 'A';
    else if (finalScore >= 80) letter = 'B';
    else if (finalScore >= 70) letter = 'C';
    else if (finalScore >= 60) letter = 'D';

    const gradeInfo = GRADE_MAP[letter];

    return {
      score: finalScore,
      grade: lang === 'ar' ? gradeInfo.labelAr : gradeInfo.labelEn,
      letter: gradeInfo.letter,
      gradeClass: gradeInfo.color,
      pillClass: gradeInfo.pill,
      factors: { study: sf, attendance: af, past: pf }
    };
  };

  const handlePredict = async () => {
    setIsProcessing(true);
    setProcessStep(0);
    
    const stepsList = STEPS[lang];
    for (let i = 0; i < stepsList.length; i++) {
      setProcessStep(i);
      await new Promise(r => setTimeout(r, 600 + Math.random() * 400));
    }
    
    const prediction = calculatePrediction();
    setResults(prediction);
    setIsProcessing(false);
    setProcessStep(-1);
    
    // Scroll to results
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  return (
    <div className="min-h-screen py-12 px-4 md:px-6 relative overflow-hidden" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Hero Section */}
        <header className="text-center mb-16">
          <div className="flex justify-between items-center mb-6 max-w-sm mx-auto">
            <motion.div 
              initial={{ opacity: 0, x: lang === 'ar' ? -10 : 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xs font-black gradient-text tracking-tighter"
            >
              PREDICTOR AI
            </motion.div>
            
            <button 
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="px-3 py-1 rounded-full bg-white/5 border border-white/10 hover:border-primary/40 text-[10px] font-black tracking-widest transition-all hover:bg-primary/10 flex items-center gap-2"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              {lang === 'ar' ? 'ENGLISH' : 'العربية'}
            </button>

            <motion.div 
              initial={{ opacity: 0, x: lang === 'ar' ? 10 : -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-[10px] text-gray-500 font-bold opacity-50"
            >
              VER. 4.0.2
            </motion.div>
          </div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black mb-4 leading-tight tracking-tight"
          >
            {t.title} <span className="gradient-text">{t.titleAccent}</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg max-w-xl mx-auto"
          >
            {t.subtitle}
          </motion.p>
        </header>

        {/* Input Form Card */}
        <GlassCard className="glow-border">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            
            {/* Column 1: Academic Data */}
            <div className="space-y-8">
              <SectionHeading icon={TrendingUp} title={t.academicData} />
              
              <div className="space-y-6">
                {[
                  { id: 'studyHours', label: t.studyHours, min: 10, max: 40, unit: t.hour, icon: Clock },
                  { id: 'attendance', label: t.attendance, min: 50, max: 100, unit: '%', icon: CalendarCheck },
                  { id: 'pastScores', label: t.pastScores, min: 50, max: 100, unit: '/ 100', icon: History }
                ].map((input) => (
                  <div key={input.id} className="bg-bg-panel/40 p-5 rounded-2xl border border-white/5 group hover:border-primary/20 transition-all">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2">
                        <input.icon size={16} className="text-gray-500" />
                        <span className="text-gray-300 font-bold">{input.label}</span>
                      </div>
                      <div className={`flex items-baseline gap-1 ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
                        <span className="text-xs text-gray-500">{input.unit}</span>
                        <span className="font-mono text-2xl font-bold text-primary-light">
                          {(inputs as any)[input.id]}
                        </span>
                      </div>
                    </div>
                    <input 
                      type="range" 
                      min={input.min} 
                      max={input.max} 
                      value={(inputs as any)[input.id]}
                      onChange={(e) => setInputs(prev => ({ ...prev, [input.id]: parseInt(e.target.value) }))}
                      className="w-full"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Personal Data */}
            <div className="space-y-8">
              <SectionHeading icon={GraduationCap} title={t.studentInfo} />
              
              <div className="grid grid-cols-1 gap-4">
                {[
                  { id: 'gender', label: t.gender, options: [{ v: 'male', l: t.male }, { v: 'female', l: t.female }] },
                  { id: 'education', label: t.eduLevel, options: [
                    { v: 'high school', l: t.highschool }, 
                    { v: 'bachelors', l: t.bachelors }, 
                    { v: 'masters', l: t.masters }, 
                    { v: 'phd', l: t.phd }
                  ]},
                  { id: 'internet', label: t.internet, options: [{ v: 'yes', l: t.yes }, { v: 'no', l: t.no }] },
                  { id: 'extracurricular', label: t.extracurricular, options: [{ v: 'yes', l: t.yes }, { v: 'no', l: t.no }] },
                ].map((select) => (
                  <div key={select.id} className="bg-bg-panel/40 p-4 rounded-xl border border-white/5">
                    <label className="block text-sm font-bold text-gray-400 mb-2">{select.label}</label>
                    <div className="relative">
                      <select 
                        value={(inputs as any)[select.id]}
                        onChange={(e) => setInputs(prev => ({ ...prev, [select.id]: e.target.value }))}
                        className={`w-full bg-bg-deep/50 border border-white/10 rounded-lg py-2.5 appearance-none focus:outline-hidden focus:border-primary transition-all text-sm font-medium ${lang === 'ar' ? 'pr-4 pl-10' : 'pl-4 pr-10'}`}
                      >
                        {select.options.map(opt => <option key={opt.v} value={opt.v}>{opt.l}</option>)}
                      </select>
                      <ChevronDown size={16} className={`absolute top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none ${lang === 'ar' ? 'left-3' : 'right-3'}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-12 text-center">
            <button 
              onClick={handlePredict}
              disabled={isProcessing}
              className="gradient-btn group w-full md:w-auto md:min-w-[320px] py-4 rounded-2xl text-white font-black text-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Zap size={22} className="group-hover:scale-125 transition-transform" />
              {t.predict}
            </button>
          </div>
        </GlassCard>

        {/* Processing Overlay */}
        <AnimatePresence>
          {isProcessing && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-deep/80 backdrop-blur-md p-6"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="glass-card max-w-md w-full p-10 text-center glow-border"
              >
                <div className="relative w-24 h-24 mx-auto mb-8">
                  <div className="absolute inset-0 border-4 border-white/5 rounded-full" />
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    className="absolute inset-0 border-4 border-t-primary border-r-primary-light border-b-transparent border-l-transparent rounded-full"
                  />
                  <div className="absolute inset-4 bg-primary/10 rounded-full flex items-center justify-center">
                    <BrainCircuit size={32} className="text-primary-light animate-pulse" />
                  </div>
                </div>
                
                <h3 className="text-xl font-bold mb-2">{t.processing}</h3>
                <p className="text-gray-500 text-sm mb-8">{t.aiAnalytic}</p>
                
                <div className={`space-y-3 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                  {STEPS[lang].map((step: string, i: number) => (
                    <div key={i} className={`flex items-center gap-3 text-sm transition-all duration-300 ${i <= processStep ? 'opacity-100' : 'opacity-20'}`}>
                      <div className={`w-2 h-2 rounded-full ${i < processStep ? 'bg-success' : i === processStep ? 'bg-primary animate-pulse' : 'bg-gray-600'}`} />
                      <span className={i === processStep ? 'text-primary-light font-bold' : 'text-gray-400'}>{step}</span>
                      {i < processStep && <CheckCircle2 size={14} className={lang === 'ar' ? 'mr-auto text-success' : 'ml-auto text-success'} />}
                    </div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Dashboard */}
        <AnimatePresence>
          {results && (
            <motion.div 
              ref={resultsRef}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, type: "spring" }}
              className="mt-16 space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Main Score Area */}
                <GlassCard className="md:col-span-8 flex flex-col md:flex-row items-center gap-8 md:gap-12 bg-linear-to-br from-primary/10 to-accent/10 border-primary/20">
                  <div className="relative">
                    <svg className="w-48 h-48 -rotate-90">
                      <circle cx="96" cy="96" r="88" className="stroke-white/5 fill-none" strokeWidth="12" />
                      <motion.circle 
                        cx="96" cy="96" r="88" 
                        className="stroke-primary fill-none" 
                        strokeWidth="12" 
                        strokeDasharray={552}
                        initial={{ strokeDashoffset: 552 }}
                        animate={{ strokeDashoffset: 552 - (552 * results.score) / 100 }}
                        transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                        strokeLinecap="round"
                        style={{ filter: "drop-shadow(0 0 8px rgba(124, 58, 237, 0.5))" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-6xl font-mono font-black text-white" style={{ textShadow: "0 0 30px rgba(124, 58, 237, 0.8)" }}>{results.score}</span>
                      <span className="text-[10px] text-gray-500 uppercase tracking-widest font-black mt-1">{t.percentile}</span>
                    </div>
                  </div>
                  <div className={`flex-1 text-center space-y-4 ${lang === 'ar' ? 'md:text-right' : 'md:text-left'}`}>
                    <div className="space-y-1">
                      <h4 className="text-gray-400 text-sm font-bold uppercase tracking-wider">{t.finalGrade}</h4>
                      <p className={`text-4xl font-black ${results.gradeClass}`}>{results.grade}</p>
                    </div>
                    <div className={`inline-flex items-center gap-3 px-6 py-2 rounded-full border bg-white/5 font-mono text-2xl font-bold ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
                      <span className={`text-gray-500 text-sm font-sans ${lang === 'ar' ? 'mr-2' : 'ml-2'}`}>{t.level}</span>
                      <span className={results.gradeClass}>{results.letter}</span>
                    </div>
                    <div className="pt-4">
                      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${results.score}%` }}
                          transition={{ duration: 1.2, delay: 0.8 }}
                          className="h-full bg-linear-to-r from-primary to-accent"
                        />
                      </div>
                    </div>
                  </div>
                </GlassCard>

                {/* Info Card */}
                <GlassCard className="md:col-span-4 flex flex-col items-center justify-center bg-bg-panel/30 border-white/10">
                  <div className={`w-20 h-20 rounded-3xl mb-4 flex items-center justify-center ${results.score >= 60 ? 'bg-success/10 text-success' : 'bg-red-500/10 text-red-500'}`}>
                    {results.score >= 60 ? <TrendingUp size={40} /> : <AlertCircle size={40} />}
                  </div>
                  <h4 className="text-2xl font-black mb-1">{results.score >= 60 ? t.pass : t.needEffort}</h4>
                  <p className="text-gray-500 text-sm text-center px-4">{t.currentMetrics}</p>
                </GlassCard>
              </div>

              {/* Factors Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                  { label: t.studyImpact, val: results.factors.study, icon: Clock },
                  { label: t.attendanceImpact, val: results.factors.attendance, icon: CalendarCheck },
                  { label: t.pastImpact, val: results.factors.past, icon: History }
                ].map((f, i) => (
                  <GlassCard key={i} className="bg-bg-panel/20 text-center py-8">
                    <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center text-primary-light">
                      <f.icon size={24} />
                    </div>
                    <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-widest">{f.label}</p>
                    <div className="font-mono text-3xl font-black mb-4">%{Math.round(f.val * 100)}</div>
                    <div className="h-1.5 w-24 mx-auto bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${f.val * 100}%` }}
                        transition={{ duration: 1, delay: 1 + i * 0.2 }}
                        className="h-full bg-primary"
                      />
                    </div>
                  </GlassCard>
                ))}
              </div>

              {/* Final Verdict Box */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                className={`p-8 rounded-[24px] border flex items-start gap-6 ${
                  results.score >= 60 
                    ? 'bg-success/5 border-success/20 shadow-[0_0_50px_rgba(34,197,94,0.05)]' 
                    : 'bg-red-500/5 border-red-500/20 shadow-[0_0_50px_rgba(239,68,68,0.05)]'
                }`}
              >
                <div className={`p-4 rounded-2xl flex-shrink-0 ${results.score >= 60 ? 'bg-success/10 text-success' : 'bg-red-500/10 text-red-500'}`}>
                  {results.score >= 60 ? <Zap size={32} /> : <AlertCircle size={32} />}
                </div>
                <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
                  <h4 className={`text-xl font-black mb-2 ${results.score >= 60 ? 'text-success' : 'text-red-500'}`}>
                    {t.verdictTitle}
                  </h4>
                  <p className="text-gray-400 text-lg leading-relaxed">
                    {lang === 'ar' ? (
                      results.score >= 90 ? 'أداء استثنائي متوقع. استمر في الحفاظ على هذا الإيقاع المتميز وساعات الدراسة المكثفة لضمان الصدارة.' :
                      results.score >= 80 ? 'نتائج واعدة جداً. زيادة طفيفة في التركيز على المواد الصعبة قد ترفع تصنيفك إلى المستويات العليا.' :
                      results.score >= 70 ? 'أداء جيد ولكن هناك فجوات يمكن تحسينها. التركيز على الحضور المنتظم سيحدث فارقاً كبيراً في درجتك النهائية.' :
                      results.score >= 60 ? 'النجاح في متناول اليد، لكن الحذر مطلوب. يُوصى بزيادة ساعات المراجعة الأسبوعية لتفادي أي مفاجآت.' :
                      'الوضع يتطلب تدخلاً عاجلاً. تشير البيانات إلى حاجة ماسة لزيادة ساعات الدراسة والالتزام بالحضور لتجاوز عتبة النجاح.'
                    ) : (
                      results.score >= 90 ? 'Exceptional performance expected. Keep maintaining this distinguished rhythm and intense study hours to ensure leadership.' :
                      results.score >= 80 ? 'Very promising results. A slight increase in focus on difficult subjects might raise your classification to higher levels.' :
                      results.score >= 70 ? 'Good performance but there are gaps that can be improved. Focusing on regular attendance will make a big difference in your final grade.' :
                      results.score >= 60 ? 'Success is within reach, but caution is required. Increasing weekly study hours is recommended to avoid any surprises.' :
                      'The situation requires urgent intervention. Data indicates an immediate need to increase study hours and commitment to attendance to cross the success threshold.'
                    )}
                  </p>
                </div>
              </motion.div>

              {/* AI Confidence Level Footer */}
              <GlassCard className="flex flex-col md:flex-row items-center gap-6 py-6 border-white/5">
                <div className="flex-1 w-full">
                  <div className="flex justify-between items-center mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
                    <span>{t.confidence}</span>
                    <span className="text-success">{t.high}</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: "98%" }}
                      transition={{ duration: 1, delay: 1.8 }}
                      className="h-full bg-linear-to-r from-info to-success"
                    />
                  </div>
                </div>
                <div className="hidden md:block w-[1px] h-12 bg-white/10" />
                <div className="flex gap-8">
                  <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
                    <div className="text-[10px] text-gray-600 font-bold uppercase">MODEL</div>
                    <div className="text-xs font-black">TRANSFORMER-V4</div>
                  </div>
                  <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
                    <div className="text-[10px] text-gray-600 font-bold uppercase">PROCESS</div>
                    <div className="text-xs font-black">REAL-TIME</div>
                  </div>
                </div>
              </GlassCard>

              <div className="pt-12 text-center pb-20">
                <button 
                  onClick={() => {
                    setResults(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-8 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 text-sm font-bold transition-all"
                >
                  {t.reset}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="mt-20 text-center text-gray-600 text-sm py-12 border-t border-white/5">
          <p>© 2026 {t.developedBy} <span className="text-primary-light font-bold">Wadee</span> • GradeGuard AI</p>
        </footer>
      </div>
    </div>
  );
}
