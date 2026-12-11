'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Compass, ArrowRight, RotateCcw, Sparkles, CheckCircle2,
  Code2, Database, Cloud, ShieldCheck, Bot, ChevronRight
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { playSound } from '@/lib/sound';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AuthModal } from '@/components/ui/AuthModal';
import { cn } from '@/lib/utils';

type TrackKey = 'frontend' | 'backend' | 'devops' | 'security' | 'ai';

interface CareerQuestion {
  q: string;
  options: { label: string; track: TrackKey }[];
}

const CAREER_QUESTIONS: CareerQuestion[] = [
  {
    q: 'Loyiha ustida ishlayotganda sizga eng ko\'p nima yoqadi?',
    options: [
      { label: 'Chiroyli tugmalar, ranglar, animatsiyalar va qulay interfeys yasash', track: 'frontend' },
      { label: 'Ma\'lumotlar bazasi, jadvallar va tezkor API mantiqini qurish', track: 'backend' },
      { label: 'Serverlar, Docker konteynerlari va avtomatlashtirishni sozlash', track: 'devops' },
      { label: 'Tizimdagi zaifliklarni topish va xakerlardan himoya qilish', track: 'security' },
      { label: 'Sun\'iy intellekt modellari va aqlli algoritmlar bilan ishlash', track: 'ai' },
    ],
  },
  {
    q: 'Qaysi muammoni hal qilish sizga qiziqroq tuyuladi?',
    options: [
      { label: 'Sayt telefon ekranida ham kompyuterdagidek chiroyli chiqishi', track: 'frontend' },
      { label: 'Millionlab foydalanuvchi ma\'lumotlarini soniyada topib berish', track: 'backend' },
      { label: 'Kodni GitHub ga yuklaganda avtomatik serverga chiqarish (CI/CD)', track: 'devops' },
      { label: 'Parollarni xeshlash va SQL Injection hujumlarini to\'sish', track: 'security' },
      { label: 'Katta Til Modellari (LLM) ga mukammal promptlar yozish', track: 'ai' },
    ],
  },
  {
    q: 'IT LAB 11 dagi qaysi vosita sizga eng ko\'p yoqdi?',
    options: [
      { label: 'HTML/CSS Kod Muharriri va Hex Color Hunter', track: 'frontend' },
      { label: 'SQL Konsoli va Relyatsion Bazalar darsi', track: 'backend' },
      { label: 'Linux Terminali va Docker konteynerlari', track: 'devops' },
      { label: 'Kiber-Hujumdan Himoya o\'yini va Kriptografiya', track: 'security' },
      { label: 'Prompt Ustasi o\'yini va AI darsi', track: 'ai' },
    ],
  },
  {
    q: 'Kelajakda qanday yirik loyiha yaratishni xohlaysiz?',
    options: [
      { label: 'Dizayni bilan hammani lol qoldiradigan zamonaviy veb-ilova', track: 'frontend' },
      { label: 'Bank yoki elektron kundalik kabi mustahkam ma\'lumotlar tizimi', track: 'backend' },
      { label: 'Dunyo bo\'ylab millionlab so\'rovlarni ko\'taradigan Cloud tizim', track: 'devops' },
      { label: 'Davlat va kompaniyalarni kiberhujumlardan saqlovchi tizim', track: 'security' },
      { label: 'O\'quvchilarga yordam beradigan aqlli Sun\'iy Intellekt assistenti', track: 'ai' },
    ],
  },
  {
    q: 'Ish uslubingiz qanday?',
    options: [
      { label: 'Vizual detallarga va estetikaga juda e\'tiborliman', track: 'frontend' },
      { label: 'Tartib, struktura va mantiqiy bog\'liqliklarni yaxshi ko\'raman', track: 'backend' },
      { label: 'Tizimlar qanday ishlashini va avtomatlashtirishni yoqtiraman', track: 'devops' },
      { label: 'Ehtiyotkorman, hamma narsani tekshirib xatolarni qidiraman', track: 'security' },
      { label: 'Tajriba qilish, yangi g\'oyalar va ma\'lumotlarni tahlil qilishni sevaman', track: 'ai' },
    ],
  },
  {
    q: 'Qaysi texnologiya nomi sizni ko\'proq qiziqtiradi?',
    options: [
      { label: 'React, Next.js, Tailwind CSS, Figma', track: 'frontend' },
      { label: 'PostgreSQL, Node.js, REST API, Python', track: 'backend' },
      { label: 'Docker, Linux, AWS Cloud, GitHub Actions', track: 'devops' },
      { label: 'AES-256, SHA-256, Zero Trust, Firewall', track: 'security' },
      { label: 'Transformer, Gemini/GPT, Machine Learning', track: 'ai' },
    ],
  },
];

const TRACK_DETAILS: Record<
  TrackKey,
  {
    title: string;
    subtitle: string;
    desc: string;
    icon: typeof Code2;
    color: string;
    skills: string[];
    links: { label: string; href: string }[];
  }
> = {
  frontend: {
    title: 'Frontend & UI/UX Dasturchi',
    subtitle: 'Foydalanuvchi ko\'radigan go\'zal va tezkor interfeyslar muhandisi',
    desc: 'Sizda vizual did va foydalanuvchi qulayligini his qilish qobiliyati kuchli! Siz React, Next.js va Tailwind CSS orqali zamonaviy veb-ilovalar yaratishda zo\'r natija ko\'rsatasiz.',
    icon: Code2,
    color: 'from-blue-600 to-indigo-600',
    skills: ['HTML5 & CSS3', 'TypeScript / JavaScript', 'React & Next.js', 'Tailwind CSS & UI/UX'],
    links: [
      { label: 'Kod Muharririda mashq qilish', href: '/code-editor' },
      { label: 'Clean Code va SOLID darsi', href: '/darslar/module-1/m1-l4' },
    ],
  },
  backend: {
    title: 'Backend & Ma\'lumotlar Bazasi Muhandisi',
    subtitle: 'Tizimlarning yuragi, API va ma\'lumotlar bazasi arxitektori',
    desc: 'Siz mantiqiy fikrlash va tuzilmalarni boshqarishda ustasiz! Serverlar, SQL bazalar va REST API lar yaratish sizning kuchli tomoningiz.',
    icon: Database,
    color: 'from-emerald-600 to-teal-600',
    skills: ['SQL & PostgreSQL', 'REST API Arxitekturasi', 'Node.js / Python', 'Design Patterns'],
    links: [
      { label: 'SQL va Relyatsion Baza darsi', href: '/darslar/module-1/m1-l9' },
      { label: 'SQL Konsolida ishlash', href: '/terminal' },
    ],
  },
  devops: {
    title: 'DevOps & Cloud Muhandisi',
    subtitle: 'Serverlar, Docker konteynerlari va bulut infratuzilmasi ustasi',
    desc: 'Siz jarayonlarni avtomatlashtirish va barqaror tizimlar qurishga qiziqasiz! Linux, Docker va AWS/Cloud texnologiyalari sizni yuqori maoshli mutaxassisga aylantiradi.',
    icon: Cloud,
    color: 'from-cyan-600 to-blue-700',
    skills: ['Linux & Bash', 'Docker & Compose', 'CI/CD (GitHub Actions)', 'AWS Cloud & Nginx'],
    links: [
      { label: 'Linux Terminal Simulyatori', href: '/terminal' },
      { label: 'Docker Arxitekturasi darsi', href: '/darslar/module-2/m2-l4' },
    ],
  },
  security: {
    title: 'Kiberxavfsizlik Mutaxassisi',
    subtitle: 'Raqamli tizimlarni himoyalovchi kiber-qalqon',
    desc: 'Sizda sinchkovlik va zaifliklarni oldindan ko\'rish qobiliyati bor! Kriptografiya, tarmoq xavfsizligi va Zero Trust tamoyillari orqali tizimlarni himoyalaysiz.',
    icon: ShieldCheck,
    color: 'from-rose-600 to-orange-600',
    skills: ['Kriptografiya (AES, RSA, SHA-256)', 'SQLi & XSS Himoyasi', 'Zero Trust & IAM', 'Tarmoq Xavfsizligi'],
    links: [
      { label: 'Kiberxavfsizlik darsi', href: '/darslar/module-3/m3-l9' },
      { label: 'Kiber-Hujumdan Himoya o\'yini', href: '/oyinlar' },
    ],
  },
  ai: {
    title: 'Sun\'iy Intellekt & Prompt Muhandisi',
    subtitle: 'Zamonaviy AI va Katta Til Modellari bilan ishlovchi innovator',
    desc: 'Siz yangiliklarga ochiq va texnologiyaning eng ilg\'or nuqtasidasiz! LLM, Neyron tarmoqlar va Prompt Engineering orqali aqlli mahsulotlar yaratasiz.',
    icon: Bot,
    color: 'from-purple-600 to-pink-600',
    skills: ['LLM & Transformer', 'Prompt Engineering', 'Python & Data', 'AI API Integratsiyasi'],
    links: [
      { label: 'Sun\'iy Intellekt & LLM darsi', href: '/darslar/module-4/m4-l13' },
      { label: 'Prompt Ustasi o\'yini', href: '/oyinlar' },
    ],
  },
};

export default function KaryeraPage() {
  const { addScore, soundEnabled } = useAppStore();
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<TrackKey, number>>({
    frontend: 0,
    backend: 0,
    devops: 0,
    security: 0,
    ai: 0,
  });
  const [done, setDone] = useState(false);

  const handlePick = (track: TrackKey) => {
    playSound('click', soundEnabled);
    const updated = { ...scores, [track]: scores[track] + 1 };
    setScores(updated);

    if (step < CAREER_QUESTIONS.length - 1) {
      setStep((s) => s + 1);
    } else {
      setDone(true);
      playSound('win', soundEnabled);
      addScore(25);
    }
  };

  const restart = () => {
    setStep(0);
    setScores({ frontend: 0, backend: 0, devops: 0, security: 0, ai: 0 });
    setDone(false);
  };

  const topTrack = (Object.keys(scores) as TrackKey[]).reduce((a, b) =>
    scores[a] >= scores[b] ? a : b
  );
  const topInfo = TRACK_DETAILS[topTrack];
  const TopIcon = topInfo.icon;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Navbar />
      <AuthModal />

      <section className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white py-12 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-cyan-300 text-xs font-bold">
            <Compass className="w-4 h-4" />
            11-Sinf Bitiruvchilari Uchun Yo&apos;nalish Testi
          </div>
          <h1 className="text-3xl sm:text-4xl font-black">
            Qaysi IT Kasbi Sizga Mos?
          </h1>
          <p className="text-sm text-indigo-100/90 max-w-xl mx-auto">
            6 ta qiziqarli savolga javob bering va o&apos;zingizga eng mos IT yo&apos;nalishi hamda o&apos;qish xaritasini oling (+25 XP).
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-10">
        {!done ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-lg space-y-6">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Savol {step + 1} / {CAREER_QUESTIONS.length}</span>
              <span>{Math.round(((step + 1) / CAREER_QUESTIONS.length) * 100)}%</span>
            </div>

            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300"
                style={{ width: `${((step + 1) / CAREER_QUESTIONS.length) * 100}%` }}
              />
            </div>

            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              {CAREER_QUESTIONS[step].q}
            </h2>

            <div className="space-y-3">
              {CAREER_QUESTIONS[step].options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePick(opt.track)}
                  className="w-full text-left p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 text-sm font-medium transition-all flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span>{opt.label}</span>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
            <div className="text-center space-y-3">
              <div
                className={cn(
                  'w-20 h-20 rounded-3xl mx-auto flex items-center justify-center text-white shadow-lg bg-gradient-to-br',
                  topInfo.color
                )}
              >
                <TopIcon className="w-10 h-10" />
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-black">
                <Sparkles className="w-3.5 h-3.5" />
                Sizga eng mos yo&apos;nalish (+25 XP)
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {topInfo.title}
              </h2>
              <p className="text-xs font-bold text-blue-600 dark:text-blue-400">
                {topInfo.subtitle}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
                {topInfo.desc}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                O&apos;rganishingiz kerak bo&apos;lgan asosiy ko&apos;nikmalar:
              </h3>
              <div className="flex flex-wrap gap-2">
                {topInfo.skills.map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {topInfo.links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md"
                >
                  {l.label}
                  <ChevronRight className="w-4 h-4" />
                </Link>
              ))}
              <button
                onClick={restart}
                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 font-bold text-xs sm:text-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Qayta topshirish
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
