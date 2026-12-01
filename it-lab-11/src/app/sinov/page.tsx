'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  Zap, Trophy, Clock, CheckCircle2, XCircle, RotateCcw,
  ArrowRight, ArrowLeft, Flag, Brain, Sparkles, Award,
  BookOpen, Layers, Play, HelpCircle, Check, History,
  GraduationCap, ShieldAlert, ChevronRight, Shuffle
} from 'lucide-react';
import { modules } from '@/data/courses';
import { QuizQuestion } from '@/data/types';
import { useAppStore, ExamResult } from '@/lib/store';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AuthModal } from '@/components/ui/AuthModal';
import { cn } from '@/lib/utils';

interface EnrichedQuestion extends QuizQuestion {
  moduleId: string;
  moduleTitle: string;
  lessonTitle: string;
  lessonId: string;
}

type ExamMode = 'blitz' | 'module' | 'final';
type ArenaView = 'lobby' | 'exam' | 'result' | 'flashcards';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function BilimSinoviPage() {
  const { addScore, addBadge, examHistory, addExamResult } = useAppStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Flatten all 117 questions with module/lesson metadata
  const allQuestions = useMemo<EnrichedQuestion[]>(() => {
    const list: EnrichedQuestion[] = [];
    modules.forEach((mod) => {
      mod.lessons.forEach((lesson) => {
        lesson.content.quiz.forEach((q) => {
          list.push({
            ...q,
            moduleId: mod.id,
            moduleTitle: mod.title,
            lessonTitle: lesson.title,
            lessonId: lesson.id,
          });
        });
      });
    });
    return list;
  }, []);

  // Flatten all 39 lessons for flashcards
  const allFlashcards = useMemo(() => {
    return modules.flatMap((mod, idx) =>
      mod.lessons.map((lesson) => ({
        id: lesson.id,
        moduleId: mod.id,
        moduleNum: idx + 1,
        moduleTitle: mod.title,
        lessonOrder: lesson.order,
        title: lesson.title,
        description: lesson.description,
        summary: lesson.content.summary,
        realWorldExample: lesson.content.realWorldExample,
        practicalTask: lesson.content.practicalTask,
      }))
    );
  }, []);

  const [view, setView] = useState<ArenaView>('lobby');
  const [selectedModuleId, setSelectedModuleId] = useState<string>(modules[0].id);

  // Active Exam state
  const [examMode, setExamMode] = useState<ExamMode>('blitz');
  const [examTitle, setExamTitle] = useState('');
  const [examQuestions, setExamQuestions] = useState<EnrichedQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(300);
  const [totalDuration, setTotalDuration] = useState(300);
  const [lastResult, setLastResult] = useState<ExamResult | null>(null);

  // Flashcard state
  const [flashModuleFilter, setFlashModuleFilter] = useState<string>('all');
  const [flashIdx, setFlashIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState<string[]>([]);

  const filteredFlashcards = useMemo(() => {
    if (flashModuleFilter === 'all') return allFlashcards;
    return allFlashcards.filter((c) => c.moduleId === flashModuleFilter);
  }, [allFlashcards, flashModuleFilter]);

  const finishExam = useCallback(() => {
    if (examQuestions.length === 0) return;

    let correctCount = 0;
    examQuestions.forEach((q) => {
      if (answers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    const totalCount = examQuestions.length;
    const score = Math.round((correctCount / totalCount) * 100);
    const spentSec = Math.max(1, totalDuration - timeLeft);

    const result: ExamResult = {
      id: 'exam-' + Date.now().toString(36),
      mode: examMode,
      title: examTitle,
      score,
      correctCount,
      totalCount,
      durationSec: spentSec,
      date: new Date().toISOString(),
    };

    addExamResult(result);
    const xpEarned = correctCount * 15 + (score >= 80 ? 50 : 0);
    if (xpEarned > 0) addScore(xpEarned);

    if (examMode === 'blitz' && score >= 80) {
      addBadge("Blitz g'olibi");
    }
    if ((examMode === 'final' || examMode === 'module') && score >= 85) {
      addBadge("Imtihon a'lochisi");
    }

    setLastResult(result);
    setView('result');
  }, [examQuestions, answers, totalDuration, timeLeft, examMode, examTitle, addExamResult, addScore, addBadge]);

  // Timer tick
  useEffect(() => {
    if (view !== 'exam') return;
    if (timeLeft <= 0) {
      finishExam();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [view, timeLeft, finishExam]);

  const startExam = (mode: ExamMode, modId?: string) => {
    let pool: EnrichedQuestion[] = [];
    let count = 10;
    let duration = 300; // 5 min
    let title = 'Tezkor Blitz Sinovi (10 savol)';

    if (mode === 'blitz') {
      pool = shuffleArray(allQuestions).slice(0, 10);
      count = 10;
      duration = 300;
      title = 'Tezkor Blitz Sinovi';
    } else if (mode === 'module') {
      const targetMod = modules.find((m) => m.id === (modId || selectedModuleId)) || modules[0];
      const modQuestions = allQuestions.filter((q) => q.moduleId === targetMod.id);
      pool = shuffleArray(modQuestions).slice(0, Math.min(12, modQuestions.length));
      count = pool.length;
      duration = 480; // 8 min
      title = `${targetMod.title} — Nazorat`;
    } else if (mode === 'final') {
      // Pick 5 from each module = 20 balanced questions
      const perMod = modules.flatMap((m) =>
        shuffleArray(allQuestions.filter((q) => q.moduleId === m.id)).slice(0, 5)
      );
      pool = shuffleArray(perMod);
      count = pool.length;
      duration = 900; // 15 min
      title = '11-Sinf Yakuniy Imtihoni';
    }

    setExamMode(mode);
    setExamTitle(title);
    setExamQuestions(pool.slice(0, count));
    setCurrentIdx(0);
    setAnswers({});
    setFlaggedIds([]);
    setTotalDuration(duration);
    setTimeLeft(duration);
    setLastResult(null);
    setView('exam');
  };

  const toggleFlag = (qId: string) => {
    setFlaggedIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]
    );
  };

  const currentQuestion = examQuestions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const optionLetters = ['A', 'B', 'C', 'D'];

  const activeFlashcard = filteredFlashcards[flashIdx] || filteredFlashcards[0];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      <Navbar />
      <AuthModal />

      {/* HERO BANNER (visible in lobby & flashcards) */}
      {(view === 'lobby' || view === 'flashcards') && (
        <section className="bg-gradient-to-r from-indigo-900 via-blue-900 to-purple-950 text-white py-12 sm:py-16 px-4 sm:px-6 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="max-w-6xl mx-auto relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-cyan-300 text-xs sm:text-sm font-semibold mb-4 backdrop-blur-sm">
                <Trophy className="w-4 h-4 text-amber-400" />
                {allQuestions.length} ta muvozanatli savol & {allFlashcards.length} ta konspekt-kartochka
              </div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
                Bilim Sinovi &amp; Flashcard Arena
              </h1>
              <p className="mt-3 text-sm sm:text-base text-blue-100/90 max-w-2xl leading-relaxed">
                O&apos;zlashtirgan bilimlaringizni real vaqtli imtihon rejimida sinab ko&apos;ring,
                xatolaringiz ustida ishlang va qo&apos;shimcha XP hamda maxsus nishonlarni qo&apos;lga kiriting!
              </p>
            </div>

            {/* Mode Switcher */}
            <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 self-start">
              <button
                onClick={() => setView('lobby')}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all',
                  view === 'lobby'
                    ? 'bg-white text-slate-900 shadow-lg'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                )}
              >
                <Zap className="w-4 h-4 text-amber-500" />
                Imtihon Markazi
              </button>
              <button
                onClick={() => {
                  setFlashIdx(0);
                  setIsFlipped(false);
                  setView('flashcards');
                }}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all',
                  view === 'flashcards'
                    ? 'bg-white text-slate-900 shadow-lg'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                )}
              >
                <Brain className="w-4 h-4 text-cyan-500" />
                Flashcardlar
              </button>
            </div>
          </div>
        </section>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10">
        {/* === VIEW 1: LOBBY === */}
        {view === 'lobby' && (
          <div className="space-y-10">
            {/* 3 Exam Mode Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Blitz */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-amber-500/40 transition-all flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-2xl bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400">
                      <Zap className="w-7 h-7" />
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                      5 daqiqa
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                    Tezkor Blitz Sinovi
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
                    Barcha 4 ta bosqichdan tasodifiy tanlangan 10 ta savol. Tezkor fikrlash va bilimlarni charxlash uchun ideal!
                  </p>
                  <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 mb-6">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      10 ta tasodifiy test savoli
                    </li>
                    <li className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-500 shrink-0" />
                      80%+ natijada &quot;Blitz g&apos;olibi&quot; nishoni
                    </li>
                  </ul>
                </div>

                <button
                  onClick={() => startExam('blitz')}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-sm shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Blitzni Boshlash
                </button>
              </div>

              {/* Module Exam */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-blue-500/40 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-2xl bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400">
                      <Layers className="w-7 h-7" />
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                      8 daqiqa
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                    Modul Nazorat Ishi
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                    O&apos;zingiz xohlagan bitta bosqichni tanlab, shu bo&apos;lim bo&apos;yicha chuqurlashtirilgan nazorat testini topshiring.
                  </p>

                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Bosqichni tanlang:
                  </label>
                  <select
                    value={selectedModuleId}
                    onChange={(e) => setSelectedModuleId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {modules.map((m, idx) => (
                      <option key={m.id} value={m.id}>
                        {idx + 1}-Bosqich: {m.title}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={() => startExam('module', selectedModuleId)}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Nazoratni Boshlash
                </button>
              </div>

              {/* Final 11th Grade Exam */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-purple-500/40 transition-all flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 px-3 py-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-[10px] font-black uppercase tracking-wider rounded-bl-2xl">
                  11-Sinf Imtihon
                </div>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-2xl bg-purple-100 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400">
                      <GraduationCap className="w-7 h-7" />
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300">
                      15 daqiqa
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                    Yakuniy Katta Imtihon
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
                    Barcha 4 ta bosqichdan teng taqsimlangan 20 ta savol (SDLC/SQL, DevOps, Cloud/Kiberxavfsizlik, Startap/AI).
                  </p>
                  <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 mb-6">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      20 ta kompleks imtihon savoli
                    </li>
                    <li className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-purple-500 shrink-0" />
                      85%+ natijada &quot;Imtihon a&apos;lochisi&quot; nishoni
                    </li>
                  </ul>
                </div>

                <button
                  onClick={() => startExam('final')}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-sm shadow-lg shadow-purple-500/25 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                >
                  <Trophy className="w-4 h-4" />
                  Imtihonni Topshirish
                </button>
              </div>
            </div>

            {/* Flashcards Banner Promo */}
            <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
              <div className="flex items-start gap-4">
                <div className="p-3.5 rounded-2xl bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 shrink-0">
                  <Brain className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">
                    Imtihondan oldin tezkor takrorlash kerakmi?
                  </h3>
                  <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
                    Barcha 39 ta darsning eng muhim xulosalari va hayotiy misollarini Interaktiv Flashcardlar rejimida 5 daqiqada ko&apos;rib chiqing.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setFlashIdx(0);
                  setIsFlipped(false);
                  setView('flashcards');
                }}
                className="shrink-0 px-6 py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm shadow-lg shadow-cyan-500/25 transition-all flex items-center gap-2 cursor-pointer"
              >
                Flashcardlarni Ochish
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Recent Exam History */}
            {mounted && examHistory.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-5">
                  <History className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  So&apos;nggi Topshirilgan Sinovlar Tarixi
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {examHistory.slice(0, 6).map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {item.correctCount}/{item.totalCount} to&apos;g&apos;ri · {formatTime(item.durationSec)} ·{' '}
                          {new Date(item.date).toLocaleDateString('uz-UZ')}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'px-3 py-1 rounded-xl text-sm font-black shrink-0',
                          item.score >= 80
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : item.score >= 60
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                            : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300'
                        )}
                      >
                        {item.score}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* === VIEW 2: ACTIVE EXAM === */}
        {view === 'exam' && currentQuestion && (
          <div className="space-y-6">
            {/* Top Status Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  {examTitle}
                </span>
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  Savol {currentIdx + 1} / {examQuestions.length}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-2xl font-mono text-base font-black border',
                    timeLeft <= 60
                      ? 'bg-red-50 border-red-200 text-red-600 dark:bg-red-950/40 dark:border-red-800 dark:text-red-400 animate-pulse'
                      : 'bg-slate-100 border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100'
                  )}
                >
                  <Clock className="w-4 h-4" />
                  {formatTime(timeLeft)}
                </div>

                <button
                  onClick={finishExam}
                  className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  Yakunlash ({answeredCount}/{examQuestions.length})
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Main Question Card */}
              <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    {currentQuestion.moduleTitle} · {currentQuestion.lessonTitle}
                  </span>

                  <button
                    onClick={() => toggleFlag(currentQuestion.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer',
                      flaggedIds.includes(currentQuestion.id)
                        ? 'bg-amber-100 border-amber-400 text-amber-800 dark:bg-amber-900/40 dark:border-amber-600 dark:text-amber-300'
                        : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                    )}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    {flaggedIds.includes(currentQuestion.id) ? 'Belgilangan' : 'Belgilab qo\'yish'}
                  </button>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                  {currentQuestion.question}
                </h3>

                <div className="space-y-3">
                  {currentQuestion.options.map((opt, oIdx) => {
                    const isSelected = answers[currentQuestion.id] === oIdx;
                    return (
                      <button
                        key={oIdx}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [currentQuestion.id]: oIdx }))
                        }
                        className={cn(
                          'w-full text-left p-4 rounded-2xl border-2 text-sm font-medium transition-all flex items-center gap-3.5 cursor-pointer',
                          isSelected
                            ? 'border-blue-600 bg-blue-50/90 dark:bg-blue-950/60 text-blue-950 dark:text-white shadow-sm'
                            : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 text-slate-700 dark:text-slate-300'
                        )}
                      >
                        <span
                          className={cn(
                            'w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shrink-0 border transition-all',
                            isSelected
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                          )}
                        >
                          {optionLetters[oIdx]}
                        </span>
                        <span className="flex-1 leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Prev / Next Navigation */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <button
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    disabled={currentIdx === 0}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Oldingi
                  </button>

                  {currentIdx < examQuestions.length - 1 ? (
                    <button
                      onClick={() => setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md cursor-pointer"
                    >
                      Keyingi savol
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={finishExam}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md cursor-pointer"
                    >
                      Imtihonni Yakunlash
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Navigator Grid */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm h-fit space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Savollar xaritasi
                </h4>
                <div className="grid grid-cols-5 gap-2">
                  {examQuestions.map((q, idx) => {
                    const isCurrent = idx === currentIdx;
                    const isAnswered = answers[q.id] !== undefined;
                    const isFlagged = flaggedIds.includes(q.id);
                    return (
                      <button
                        key={q.id}
                        onClick={() => setCurrentIdx(idx)}
                        className={cn(
                          'h-9 rounded-xl text-xs font-black border transition-all relative cursor-pointer',
                          isCurrent
                            ? 'border-blue-600 bg-blue-600 text-white shadow-md'
                            : isAnswered
                            ? 'border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        )}
                      >
                        {idx + 1}
                        {isFlagged && (
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white dark:border-slate-900" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-emerald-500/30 border border-emerald-500 inline-block" />
                    Javob berilgan: {answeredCount} ta
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-amber-500 inline-block" />
                    Belgilangan: {flaggedIds.length} ta
                  </div>
                </div>

                <button
                  onClick={() => setView('lobby')}
                  className="w-full py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all cursor-pointer"
                >
                  Chiqish
                </button>
              </div>
            </div>
          </div>
        )}

        {/* === VIEW 3: RESULT === */}
        {view === 'result' && lastResult && (
          <div className="space-y-8">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-5">
              <div
                className={cn(
                  'w-20 h-20 rounded-3xl mx-auto flex items-center justify-center shadow-lg',
                  lastResult.score >= 80
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white'
                    : lastResult.score >= 60
                    ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white'
                    : 'bg-gradient-to-br from-rose-500 to-red-600 text-white'
                )}
              >
                <Trophy className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                  {lastResult.title}
                </span>
                <h2 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white mt-1">
                  {lastResult.score}% Natija
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
                  {lastResult.totalCount} ta savoldan{' '}
                  <strong className="text-slate-900 dark:text-white">{lastResult.correctCount} tasiga</strong>{' '}
                  to&apos;g&apos;ri javob berdingiz ({formatTime(lastResult.durationSec)} ichida).
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
                <div className="px-4 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-bold">
                  +{lastResult.correctCount * 15 + (lastResult.score >= 80 ? 50 : 0)} XP qo&apos;shildi!
                </div>
                {lastResult.score >= 80 && (
                  <div className="px-4 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    A&apos;lo daraja!
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center gap-3 pt-4 flex-wrap">
                <button
                  onClick={() => startExam(examMode, selectedModuleId)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Qayta topshirish
                </button>
                <button
                  onClick={() => setView('lobby')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm cursor-pointer"
                >
                  Barcha rejimlar
                </button>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-sm"
                >
                  Dashboard
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Detailed Review */}
            <div className="space-y-4">
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Savollar tahlili va tushuntirishlar
              </h3>
              {examQuestions.map((q, idx) => {
                const userAns = answers[q.id];
                const isCorrect = userAns === q.correctAnswer;
                return (
                  <div
                    key={q.id}
                    className={cn(
                      'bg-white dark:bg-slate-900 rounded-3xl p-6 border shadow-sm space-y-3',
                      isCorrect
                        ? 'border-emerald-200 dark:border-emerald-800/70'
                        : 'border-rose-200 dark:border-rose-800/70'
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-bold text-slate-400">
                          {idx + 1}-savol · {q.lessonTitle}
                        </span>
                        <h4 className="font-bold text-base text-slate-900 dark:text-white mt-0.5">
                          {q.question}
                        </h4>
                      </div>
                      {isCorrect ? (
                        <span className="shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          To&apos;g&apos;ri
                        </span>
                      ) : (
                        <span className="shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                          <XCircle className="w-3.5 h-3.5" />
                          {userAns === undefined ? 'Belgilanmagan' : 'Noto\'g\'ri'}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, oIdx) => {
                        const isRight = oIdx === q.correctAnswer;
                        const isPicked = oIdx === userAns;
                        return (
                          <div
                            key={oIdx}
                            className={cn(
                              'p-3 rounded-xl border flex items-center gap-2',
                              isRight
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-600 dark:text-emerald-200 font-semibold'
                                : isPicked
                                ? 'bg-rose-50 border-rose-400 text-rose-900 dark:bg-rose-950/40 dark:border-rose-600 dark:text-rose-200'
                                : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800/40 dark:border-slate-800 dark:text-slate-400'
                            )}
                          >
                            <span className="font-black">{optionLetters[oIdx]}.</span>
                            <span>{opt}</span>
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/30 p-3 rounded-xl border border-blue-100 dark:border-blue-900/50">
                      💡 <strong>Izoh:</strong> {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* === VIEW 4: FLASHCARDS === */}
        {view === 'flashcards' && activeFlashcard && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Filter & Counter */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2">
                <select
                  value={flashModuleFilter}
                  onChange={(e) => {
                    setFlashModuleFilter(e.target.value);
                    setFlashIdx(0);
                    setIsFlipped(false);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-800 dark:text-white"
                >
                  <option value="all">Barcha modullar ({allFlashcards.length} ta)</option>
                  {modules.map((m, idx) => (
                    <option key={m.id} value={m.id}>
                      {idx + 1}-Bosqich: {m.title} ({m.lessons.length} ta)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 text-xs font-bold text-slate-500 dark:text-slate-400">
                <span className="px-3 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                  Yodlandi: {masteredCards.length} / {allFlashcards.length}
                </span>
                <span>
                  {flashIdx + 1} / {filteredFlashcards.length}
                </span>
              </div>
            </div>

            {/* Interactive Flip Card */}
            <div
              onClick={() => setIsFlipped((f) => !f)}
              className={cn(
                'min-h-[340px] rounded-3xl p-8 sm:p-10 border-2 shadow-xl cursor-pointer transition-all duration-300 flex flex-col justify-between select-none',
                isFlipped
                  ? 'bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 text-white border-indigo-500/50'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'px-3 py-1 rounded-full text-xs font-bold',
                    isFlipped
                      ? 'bg-white/15 text-cyan-300'
                      : 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
                  )}
                >
                  {activeFlashcard.moduleNum}-Bosqich · {activeFlashcard.lessonOrder}-dars
                </span>
                <span
                  className={cn(
                    'text-xs font-bold uppercase tracking-wider',
                    isFlipped ? 'text-amber-300' : 'text-slate-400'
                  )}
                >
                  {isFlipped ? '✨ Javob va Xulosa' : '❓ Mavzuni eslang (Bosing)'}
                </span>
              </div>

              {!isFlipped ? (
                <div className="my-auto py-8 text-center space-y-4">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                    {activeFlashcard.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
                    {activeFlashcard.description}
                  </p>
                </div>
              ) : (
                <div className="my-auto py-6 space-y-5">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-1.5">
                      Asosiy Xulosa
                    </h4>
                    <p className="text-base sm:text-lg font-semibold leading-relaxed text-white">
                      {activeFlashcard.summary}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/10 border border-white/15">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1">
                      Hayotiy misol
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed line-clamp-4">
                      {activeFlashcard.realWorldExample}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-xs pt-4 border-t border-slate-200/20">
                <span className={isFlipped ? 'text-slate-400' : 'text-slate-400'}>
                  Kartochkani aylantirish uchun ustiga bosing
                </span>
                <Link
                  href={`/darslar/${activeFlashcard.moduleId}/${activeFlashcard.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className={cn(
                    'font-bold hover:underline inline-flex items-center gap-1',
                    isFlipped ? 'text-cyan-300' : 'text-blue-600 dark:text-blue-400'
                  )}
                >
                  Darsni ochish
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Card Controls */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <button
                onClick={() => {
                  setIsFlipped(false);
                  setFlashIdx((i) => (i > 0 ? i - 1 : filteredFlashcards.length - 1));
                }}
                className="px-5 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold text-sm flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Oldingi
              </button>

              <button
                onClick={() => {
                  if (!masteredCards.includes(activeFlashcard.id)) {
                    setMasteredCards((prev) => [...prev, activeFlashcard.id]);
                    addScore(5);
                  }
                  setIsFlipped(false);
                  setFlashIdx((i) => (i + 1) % filteredFlashcards.length);
                }}
                className={cn(
                  'px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 shadow-md transition-all cursor-pointer',
                  masteredCards.includes(activeFlashcard.id)
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                )}
              >
                <CheckCircle2 className="w-4 h-4" />
                {masteredCards.includes(activeFlashcard.id) ? 'Yodlangan (+5 XP)' : 'Eslab qoldim (+5 XP)'}
              </button>

              <button
                onClick={() => {
                  setIsFlipped(false);
                  setFlashIdx((i) => (i + 1) % filteredFlashcards.length);
                }}
                className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center gap-2 shadow-md cursor-pointer"
              >
                Keyingi
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
