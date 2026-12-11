'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Award, BookOpen, CheckCircle2, Clock, Code2, 
  Layers, Trophy, Star, ShieldCheck, Flame, User,
  ChevronRight, ArrowRight, BarChart3, Sparkles,
  Zap, Target, Terminal, Compass, Check, CreditCard,
  QrCode, Calendar, School, Bookmark, GraduationCap
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { modules, getAllLessons } from '@/data/courses';
import { cn } from '@/lib/utils';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AuthModal from '@/components/ui/AuthModal';

// Badges system definition
interface BadgeDef {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  glow: string;
}

const allBadges: BadgeDef[] = [
  {
    id: 'Birinchi qadam',
    title: 'Birinchi qadam',
    description: 'Birinchi darsni muvaffaqiyatli yakunladingiz',
    icon: Flame,
    color: 'from-amber-500 to-orange-500',
    glow: 'rgba(245, 158, 11, 0.4)'
  },
  {
    id: 'Test chempioni',
    title: 'Test chempioni',
    description: 'Mini-testda 90% yoki undan yuqori natija ko\'rsatdingiz',
    icon: Trophy,
    color: 'from-yellow-400 to-amber-600',
    glow: 'rgba(234, 179, 8, 0.4)'
  },
  {
    id: 'Izlanuvchi',
    title: 'Izlanuvchi',
    description: 'Kamida 5 ta darsni muvaffaqiyatli o\'zlashtirdingiz',
    icon: Star,
    color: 'from-blue-500 to-indigo-600',
    glow: 'rgba(59, 130, 246, 0.4)'
  },
  {
    id: 'Modul ustasi',
    title: 'Modul ustasi',
    description: 'Bitta butun modul darslarini 100% tugatdingiz',
    icon: ShieldCheck,
    color: 'from-emerald-500 to-teal-600',
    glow: 'rgba(16, 185, 129, 0.4)'
  },
  {
    id: 'IT mutaxassisi',
    title: 'IT mutaxassisi',
    description: 'Barcha 39 ta darsni to\'liq tamomladingiz',
    icon: Award,
    color: 'from-purple-600 to-pink-600',
    glow: 'rgba(168, 85, 247, 0.4)'
  },
  {
    id: "Blitz g'olibi",
    title: "Blitz g'olibi",
    description: "Tezkor Blitz Sinovida 80% dan yuqori natija ko'rsatdingiz",
    icon: Zap,
    color: 'from-amber-400 to-rose-500',
    glow: 'rgba(245, 158, 11, 0.4)'
  },
  {
    id: "Imtihon a'lochisi",
    title: "Imtihon a'lochisi",
    description: "Modul yoki Yakuniy imtihonda 85%+ ball oldingiz",
    icon: GraduationCap,
    color: 'from-cyan-500 to-blue-600',
    glow: 'rgba(6, 182, 212, 0.4)'
  },
  {
    id: 'Algoritm ustasi',
    title: 'Algoritm ustasi',
    description: 'Kod Mashqlaridan kamida 3 ta masalani muvaffaqiyatli yechdingiz',
    icon: Code2,
    color: 'from-emerald-400 to-cyan-600',
    glow: 'rgba(16, 185, 129, 0.4)'
  },
  {
    id: "O'yin chempioni",
    title: "O'yin chempioni",
    description: "IT Mini-O'yinlardan birida yuqori rekord o'rnatdingiz",
    icon: Trophy,
    color: 'from-fuchsia-500 to-purple-600',
    glow: 'rgba(217, 70, 239, 0.4)'
  }
];

export default function DashboardPage() {
  const { 
    user, progress, totalScore, badges, 
    getTotalProgress, getModuleProgress, setShowAuthModal,
    addBadge, schoolName, bookmarks, lessonNotes, examHistory,
    streakCount, solvedChallenges, registeredUsers, dailyQuests, claimDailyQuestBonus
  } = useAppStore();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const totalProgress = mounted ? getTotalProgress() : 0;
  const completedLessons = mounted ? progress.filter((p) => p.completed) : [];
  
  // Calculate completed modules
  const completedModulesCount = mounted ? modules.filter((m) => getModuleProgress(m.id) === 100).length : 0;

  // Auto award badges on page view if criteria met
  useEffect(() => {
    if (!mounted) return;
    if (completedLessons.length >= 1) addBadge('Birinchi qadam');
    if (completedLessons.length >= 5) addBadge('Izlanuvchi');
    if (completedModulesCount >= 1) addBadge('Modul ustasi');
    if (completedLessons.length >= 39) addBadge('IT mutaxassisi');
  }, [mounted, completedLessons.length, completedModulesCount, addBadge]);

  const allLessonsMap = getAllLessons();

  // Student Level calculation
  const getStudentLevel = (score: number) => {
    if (score >= 1500) return { title: 'Senior Developer', level: 5, color: 'text-purple-600 dark:text-purple-400', progress: 100 };
    if (score >= 1000) return { title: 'Middle Developer', level: 4, color: 'text-blue-600 dark:text-blue-400', progress: Math.min(100, Math.round((score - 1000) / 5)) };
    if (score >= 500) return { title: 'Junior+ Developer', level: 3, color: 'text-cyan-600 dark:text-cyan-400', progress: Math.min(100, Math.round((score - 500) / 5)) };
    if (score >= 200) return { title: 'Junior Developer', level: 2, color: 'text-emerald-600 dark:text-emerald-400', progress: Math.min(100, Math.round((score - 200) / 3)) };
    return { title: 'Boshlang\'ich Dasturchi', level: 1, color: 'text-amber-600 dark:text-amber-400', progress: Math.min(100, Math.round(score / 2)) };
  };

  const currentLevel = getStudentLevel(totalScore);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300 selection:bg-blue-600 selection:text-white">
      <Navbar />
      <AuthModal />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        
        {/* User Not Logged In State */}
        {!user && mounted && (
          <div className="relative overflow-hidden rounded-3xl p-8 sm:p-14 text-center border border-blue-200 dark:border-blue-500/30 shadow-xl bg-gradient-to-br from-blue-900 via-indigo-950 to-purple-950 text-white mb-12">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.15)_0,transparent_70%)]" />
            <div className="relative z-10 max-w-xl mx-auto space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mx-auto border border-white/20 shadow-inner">
                <User className="w-8 h-8 text-cyan-300" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Shaxsiy kabinetingizga xush kelibsiz!
              </h2>
              <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">
                O&apos;quv jarayoni statistikangiz, to&apos;plangan ballaringiz, ochilgan nishonlar va test tarixingizni ko&apos;rish uchun tizimga kiring.
              </p>
              <button
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 text-slate-950 font-bold text-sm shadow-xl shadow-blue-500/25 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-slate-950" />
                Kirish / Ro&apos;yxatdan o&apos;tish
              </button>
            </div>
          </div>
        )}

        {/* User Profile Header (when logged in) */}
        {user && mounted && (
          <div className="relative rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm mb-10 overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 dark:bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              
              {/* Profile Details */}
              <div className="flex items-center gap-5 sm:gap-6">
                <div className="relative">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white font-black text-2xl sm:text-3xl flex items-center justify-center shadow-lg shadow-blue-500/30 ring-4 ring-blue-500/10">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" title="Faol holatda" />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 uppercase tracking-wider">
                      {user.role === 'teacher' ? 'Ustoz / O\'qituvchi' : '11-sinf O\'quvchisi'}
                    </span>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700">
                      Sinf: {user.grade || '11-A'}
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {user.name}
                  </h1>

                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    A&apos;zolik sanasi: {user.joinedAt || '2024'}
                  </p>

                  <Link
                    href="/sertifikat"
                    className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-md shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Bitiruv Sertifikatini Olish</span>
                  </Link>
                </div>
              </div>

              {/* Level & XP Gauge */}
              <div className="w-full md:w-auto p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between md:justify-end gap-6">
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs font-semibold mb-1">
                    <span className="text-slate-500 dark:text-slate-400">Daraja:</span>
                    <span className={cn('font-bold', currentLevel.color)}>
                      Level {currentLevel.level} • {currentLevel.title}
                    </span>
                  </div>
                  <div className="w-48 sm:w-56 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-700"
                      style={{ width: `${currentLevel.progress}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
                    Keyingi darajagacha {100 - currentLevel.progress}% qoldi
                  </span>
                </div>

                <div className="text-right border-l border-slate-200 dark:border-slate-800 pl-4">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block uppercase tracking-wider">
                    To&apos;plangan Ball
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-amber-500 dark:text-amber-400">
                    {totalScore} <span className="text-xs font-bold text-slate-400 dark:text-slate-500">XP</span>
                  </span>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ── Virtual Student ID Card (Elektron Guvohnoma) ── */}
        {user && mounted && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  Elektron O&apos;quvchi Guvohnomasi (Digital ID Card)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  IT LAB 11 platformasi tomonidan tasdiqlangan rasmiy raqamli o&apos;quvchi kartasi
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                TASDIQLANGAN
              </span>
            </div>

            {/* The Cyber Holographic Card Container */}
            <div className="relative max-w-xl mx-auto rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white shadow-2xl border-2 border-indigo-500/30 overflow-hidden">
              {/* Background Holographic Glow & Patterns */}
              <div className="absolute -top-24 -right-24 w-60 h-60 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.05)_0%,transparent_50%,rgba(255,255,255,0.02)_100%)] pointer-events-none" />

              {/* Card Header */}
              <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4 mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center font-black text-white shadow-md text-sm border border-white/20">
                    IT
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base tracking-wide text-white">
                      IT LAB 11 ACADEMY
                    </h3>
                    <p className="text-[10px] text-blue-200 uppercase tracking-widest font-semibold">
                      O&apos;zbekiston Respublikasi • Raqamli Ta&apos;lim
                    </p>
                  </div>
                </div>

                {/* EMV Gold Smart Chip Graphic */}
                <div className="w-11 h-8 rounded-md bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 border border-amber-300 shadow-inner flex items-center justify-center">
                  <div className="w-8 h-5 border border-amber-800/40 rounded flex flex-col justify-around px-0.5">
                    <div className="w-full h-px bg-amber-800/30" />
                    <div className="w-full h-px bg-amber-800/30" />
                  </div>
                </div>
              </div>

              {/* Card Body: Student details & Avatar */}
              <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white font-black text-2xl sm:text-3xl flex items-center justify-center shadow-xl border-2 border-white/20">
                    {user.firstName ? user.firstName.charAt(0).toUpperCase() : user.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-cyan-300 block">
                      O&apos;quvchi Ism-Familiyasi
                    </span>
                    <h4 className="text-lg sm:text-xl font-black text-white tracking-wide">
                      {user.lastName ? `${user.lastName} ${user.firstName}` : user.name}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-blue-100">
                      <span className="bg-white/10 px-2.5 py-0.5 rounded-md font-semibold border border-white/10">
                        Sinf: {user.grade || '11-A'}
                      </span>
                      {user.birthDate && (
                        <span className="bg-white/10 px-2.5 py-0.5 rounded-md font-semibold border border-white/10 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-cyan-400" />
                          {user.birthDate}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* QR Code Graphic Mockup */}
                <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto border-t sm:border-t-0 border-white/10 pt-3 sm:pt-0">
                  <div className="p-2 rounded-xl bg-white text-slate-900 shadow-lg">
                    <QrCode className="w-10 h-10" />
                  </div>
                  <span className="text-[9px] font-mono text-blue-200 mt-1.5 block">
                    SCAN TO VERIFY
                  </span>
                </div>
              </div>

              {/* Card Footer */}
              <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-blue-200">
                <div>
                  <span className="text-slate-400 text-[10px] block font-sans">Karta Raqami:</span>
                  <span className="font-bold text-white tracking-wider">
                    ID: UZ-IT11-{user.id ? user.id.slice(-6).toUpperCase() : '8842'}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-slate-400 text-[10px] block font-sans">O&apos;quv Muassasasi:</span>
                  <span className="font-semibold text-white">
                    {schoolName || '11-sonli ixtisoslashtirilgan maktab'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Kunlik Vazifalar (Daily Quests) ── */}
        {mounted && (() => {
          const today = new Date().toISOString().split('T')[0];
          const isToday = dailyQuests.date === today;
          const lDone = isToday && dailyQuests.lessonDone;
          const cDone = isToday && dailyQuests.challengeDone;
          const gDone = isToday && dailyQuests.gameDone;
          const claimed = isToday && dailyQuests.bonusClaimed;
          const allDone = lDone && cDone && gDone;

          return (
            <section className="mb-8 rounded-3xl p-5 sm:p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    Bugungi Kunlik Vazifalar (+50 Bonus XP)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    3 ta kichik vazifani bajaring va qo&apos;shimcha XP mukofotini oling!
                  </p>
                </div>

                {allDone && !claimed ? (
                  <button
                    onClick={() => claimDailyQuestBonus()}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-black shadow-md animate-pulse cursor-pointer"
                  >
                    🎁 +50 XP Bonusni Olish
                  </button>
                ) : claimed ? (
                  <span className="px-3.5 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                    ✓ Bugungi bonus olindi!
                  </span>
                ) : (
                  <Link
                    href="/karyera"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 text-xs font-bold border border-indigo-200 dark:border-indigo-800"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    IT Karyera Testi
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { label: '1 ta darsni yakunlash', done: lDone, href: '/darslar' },
                  { label: '1 ta kod masalasi yechish', done: cDone, href: '/mashqlar' },
                  { label: '1 ta mini-o\'yin o\'ynash', done: gDone, href: '/oyinlar' },
                ].map((q) => (
                  <Link
                    key={q.label}
                    href={q.href}
                    className={cn(
                      'p-3.5 rounded-2xl border flex items-center gap-3 text-xs font-bold transition-all',
                      q.done
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                        : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                    )}
                  >
                    <CheckCircle2 className={cn('w-4 h-4 shrink-0', q.done ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-700')} />
                    <span>{q.label}</span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })()}

        {/* ── 4 Stats Cards Grid ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-10">
          
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-sm">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">O&apos;tilgan darslar</span>
              <BookOpen className="w-5 h-5 text-blue-500 dark:text-blue-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {completedLessons.length} <span className="text-xs text-slate-400 font-normal">/ 39 ta</span>
            </div>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-2 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {totalProgress}% o&apos;zlashtirildi
            </span>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-sm">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Kunlik Streak &amp; Mashqlar</span>
              <Flame className="w-5 h-5 text-orange-500" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>{mounted ? streakCount : 0} kun</span>
              <span className="text-sm font-bold text-orange-500">🔥</span>
            </div>
            <Link
              href="/mashqlar"
              className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold mt-2 inline-flex items-center gap-1 hover:underline"
            >
              <Code2 className="w-3.5 h-3.5" />
              {mounted ? solvedChallenges.length : 0} / 10 ta kod masalasi
            </Link>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-sm">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Jami to&apos;plangan ball</span>
              <Award className="w-5 h-5 text-amber-500 dark:text-amber-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-amber-500 dark:text-amber-400">
              {totalScore} <span className="text-xs text-slate-400 font-normal">XP</span>
            </div>
            <span className="text-[11px] text-amber-600 dark:text-amber-400/90 font-semibold mt-2 inline-block">
              +50 ball har bir dars uchun
            </span>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-sm">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Nishonlar (Badges)</span>
              <Trophy className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {badges.length} <span className="text-xs text-slate-400 font-normal">/ {allBadges.length} ochilgan</span>
            </div>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-2 inline-block">
              Faol o&apos;quvchi yutuqlari
            </span>
          </div>

        </div>

        {/* ── Progress & Modules Overview Row ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          
          {/* Left: Overall Circular Gauge (1 col) */}
          <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                Umumiy o&apos;zlashtirish foizi
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                Kurs bo&apos;yicha to&apos;liq progress holati
              </p>

              {/* Large Circular Gauge */}
              <div className="flex flex-col items-center justify-center my-4">
                <div className="relative w-44 h-44 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      className="text-slate-100 dark:text-slate-800 stroke-current"
                      strokeWidth="10"
                      fill="transparent"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      className="text-blue-600 dark:text-blue-500 stroke-current transition-all duration-1000 ease-out"
                      strokeWidth="10"
                      strokeDasharray={251.2}
                      strokeDashoffset={251.2 - (251.2 * totalProgress) / 100}
                      strokeLinecap="round"
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                      {totalProgress}%
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider mt-0.5">
                      Bajarildi
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
              <Link
                href="/darslar"
                className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Darslarni davom ettirish
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right: Module-by-Module Progress Bars (2 cols) */}
          <div className="lg:col-span-2 rounded-3xl p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              Modullar bo&apos;yicha o&apos;zlashtirish
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Har bir bosqichning o&apos;zlashtirish ko&apos;rsatkichlari
            </p>

            <div className="space-y-6">
              {modules.map((mod, idx) => {
                const modProgress = mounted ? getModuleProgress(mod.id) : 0;
                return (
                  <div key={mod.id} className="space-y-2">
                    <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                      <span className="text-slate-800 dark:text-slate-200 flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center justify-center text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {idx + 1}
                        </span>
                        {mod.title}
                      </span>
                      <span className="text-blue-600 dark:text-blue-400 font-bold">
                        {modProgress}%
                      </span>
                    </div>

                    <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700/50">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-700 bg-gradient-to-r',
                          mod.gradient
                        )}
                        style={{ width: `${Math.max(modProgress, 2)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* ── Badges Section ── */}
        <section className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm mb-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                Erishilgan Yutuqlar va Nishonlar (Badges)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Darslarni yakunlash va testlarni a&apos;lo topshirish orqali nishonlarni oching
              </p>
            </div>
            <span className="text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-3.5 py-1.5 rounded-full">
              {badges.length} / {allBadges.length} ochilgan
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {allBadges.map((badge) => {
              const isEarned = badges.includes(badge.id);
              const BadgeIcon = badge.icon;

              return (
                <div
                  key={badge.id}
                  className={cn(
                    'p-5 rounded-2xl border text-center transition-all duration-300 flex flex-col justify-between',
                    isEarned
                      ? 'border-amber-300 dark:border-amber-500/40 bg-gradient-to-b from-amber-50 via-white to-white dark:from-amber-500/10 dark:via-slate-900 dark:to-slate-900 shadow-sm hover:scale-105'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 opacity-40 grayscale'
                  )}
                >
                  <div>
                    <div className={cn(
                      'w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center text-white shadow-lg bg-gradient-to-r',
                      badge.color
                    )}>
                      <BadgeIcon className="w-7 h-7" />
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1">
                      {badge.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {badge.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <span className={cn(
                      'inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider',
                      isEarned 
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30' 
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-500'
                    )}>
                      {isEarned ? (
                        <>
                          <Check className="w-3 h-3" />
                          Ochilgan
                        </>
                      ) : (
                        'Qulflangan'
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Test Results & Activity History ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Test Scores */}
          <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-500 dark:text-blue-400" />
              Test natijalari
            </h2>

            {completedLessons.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-8 text-center italic">
                Hali testlar topshirilmagan. Darslarni boshlab birinchi testingizni topshiring!
              </p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {completedLessons.map((p) => {
                  const lessonObj = allLessonsMap.find((l) => l.id === p.lessonId);
                  return (
                    <div
                      key={p.lessonId}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 flex items-center justify-between text-xs"
                    >
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-xs">
                          {lessonObj?.title || p.lessonId}
                        </h4>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 block">
                          {p.completedAt ? new Date(p.completedAt).toLocaleDateString() : 'Bajarildi'}
                        </span>
                      </div>
                      <span className="font-black text-blue-600 dark:text-blue-400 text-sm px-2.5 py-1 rounded-lg bg-blue-100 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20">
                        {p.quizScore ?? 100}%
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Activity History */}
          <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-500 dark:text-purple-400" />
              So&apos;nggi faollik va o&apos;rganish tarixi
            </h2>

            {completedLessons.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-8 text-center italic">
                Hozircha faollik mavjud emas.
              </p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {completedLessons.slice(-6).reverse().map((p) => {
                  const lessonObj = allLessonsMap.find((l) => l.id === p.lessonId);
                  return (
                    <div
                      key={p.lessonId}
                      className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-xs"
                    >
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 shadow-sm" />
                      <div className="flex-1 truncate">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {lessonObj?.title || p.lessonId}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                          Dars va amaliy topshiriq muvaffaqiyatli yakunlandi
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* ── Saved Bookmarks & Bilim Sinovi Natijalari ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Bookmarks & Notes */}
          <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-amber-500" />
              Saqlangan darslar va konspektlar
            </h2>

            {mounted && bookmarks.length === 0 && Object.keys(lessonNotes).filter((k) => lessonNotes[k]?.trim()).length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-6 text-center italic">
                Hali xatcho&apos;pga qo&apos;shilgan darslar yoki konspektlar yo&apos;q. Istalgan dars ichidan &quot;Saqlash&quot; tugmasini bosing!
              </p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {mounted && Array.from(new Set([...bookmarks, ...Object.keys(lessonNotes).filter((k) => lessonNotes[k]?.trim())])).map((bId) => {
                  const lessonObj = allLessonsMap.find((l) => l.id === bId);
                  if (!lessonObj) return null;
                  const isSaved = bookmarks.includes(bId);
                  const note = lessonNotes[bId]?.trim();
                  return (
                    <Link
                      key={bId}
                      href={`/darslar/${lessonObj.moduleId}/${lessonObj.id}`}
                      className="block p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 hover:border-amber-400 transition-all text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                          {isSaved && <Bookmark className="w-3.5 h-3.5 text-amber-500 fill-current shrink-0" />}
                          {lessonObj.title}
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </div>
                      {note && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                          📝 {note}
                        </p>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bilim Sinovi Results */}
          <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                Bilim Sinovi Natijalari
              </h2>
              <Link
                href="/sinov"
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
              >
                Arena
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {mounted && examHistory.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 italic">
                  Hali Blitz yoki Yakuniy imtihon topshirmagansiz.
                </p>
                <Link
                  href="/sinov"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
                >
                  <Zap className="w-3.5 h-3.5" />
                  Sinovni boshlash
                </Link>
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {mounted && examHistory.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </h4>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.correctCount}/{item.totalCount} to&apos;g&apos;ri · {new Date(item.date).toLocaleDateString('uz-UZ')}
                      </span>
                    </div>
                    <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 shrink-0">
                      {item.score}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Sinf Reytingi (Leaderboard) ── */}
        <section className="mt-8 rounded-3xl p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                Sinf Reytingi (Leaderboard)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Darslar, kod masalalari va imtihonlardan to&apos;plangan ballar bo&apos;yicha yetakchilar
              </p>
            </div>
            <Link
              href="/mashqlar"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 text-xs font-bold border border-blue-200 dark:border-blue-800 hover:bg-blue-600 hover:text-white transition-all"
            >
              <Zap className="w-3.5 h-3.5" />
              Ball yig&apos;ish (+XP)
            </Link>
          </div>

          <div className="space-y-2.5">
            {mounted && (() => {
              const samplePeers = [
                { id: 'peer-1', name: 'Madina Karimova', grade: '11-A', score: 1240, streak: 7 },
                { id: 'peer-2', name: 'Jasur Aliyev', grade: '11-B', score: 980, streak: 5 },
                { id: 'peer-3', name: 'Dilnoza Rahimova', grade: '11-A', score: 760, streak: 4 },
                { id: 'peer-4', name: 'Azizbek Tursunov', grade: '11-C', score: 540, streak: 2 },
              ];
              const currentEntry = {
                id: user?.id || 'current-me',
                name: user?.name || 'Siz (Mehmon)',
                grade: user?.grade || '11-A',
                score: totalScore,
                streak: streakCount,
                isMe: true,
              };
              const extraRegistered = registeredUsers
                .filter((u) => u.role === 'student' && u.id !== user?.id && !samplePeers.some((p) => p.name === u.name))
                .map((u, i) => ({
                  id: u.id,
                  name: u.name,
                  grade: u.grade,
                  score: Math.max(120, 450 - i * 80),
                  streak: 1,
                  isMe: false,
                }));

              const board = [
                ...samplePeers.map((p) => ({ ...p, isMe: false })),
                ...extraRegistered,
                currentEntry,
              ].sort((a, b) => b.score - a.score);

              return board.slice(0, 6).map((entry, idx) => (
                <div
                  key={entry.id}
                  className={cn(
                    'p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all',
                    entry.isMe
                      ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-400 dark:border-blue-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        'w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shrink-0',
                        idx === 0
                          ? 'bg-amber-400 text-slate-950'
                          : idx === 1
                          ? 'bg-slate-300 text-slate-900'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      )}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {entry.name} {entry.isMe && <span className="text-blue-600 dark:text-blue-400">(Siz)</span>}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {entry.grade} · 🔥 {entry.streak} kun streak
                      </p>
                    </div>
                  </div>
                  <span className="font-black text-sm text-amber-600 dark:text-amber-400 shrink-0">
                    {entry.score} XP
                  </span>
                </div>
              ));
            })()}
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
