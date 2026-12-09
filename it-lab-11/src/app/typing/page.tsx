'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  Keyboard, RotateCcw, Trophy, Zap, Clock, Target,
  Sparkles, ArrowLeft, Flame
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AuthModal } from '@/components/ui/AuthModal';
import { cn } from '@/lib/utils';

type DurationOption = 15 | 30 | 60;
type WordMode = 'uzbek' | 'english-it' | 'code';

const WORD_POOLS: Record<WordMode, string[]> = {
  uzbek: [
    'dastur', 'kompyuter', 'tarmoq', 'internet', 'xavfsizlik', 'bilim', 'maktab',
    'ustoz', 'loyiha', 'tizim', 'kod', 'sahifa', 'server', 'jadval', 'fayl',
    'tezkor', 'algoritm', 'mantiq', 'yangi', 'zamonaviy', 'raqamli', 'axborot',
    'baza', 'kalit', 'parol', 'ekran', 'tugma', 'oyna', 'natija', 'hisob',
    'talaba', 'goya', 'jamoa', 'reja', 'maqsad', 'muvaffaqiyat', 'kelajak',
    'texnologiya', 'suniy', 'intellekt', 'bulut', 'xotira', 'tezlik', 'sifati'
  ],
  'english-it': [
    'function', 'variable', 'server', 'database', 'docker', 'container', 'linux',
    'terminal', 'branch', 'commit', 'merge', 'deploy', 'cloud', 'security',
    'network', 'protocol', 'client', 'request', 'response', 'status', 'schema',
    'query', 'index', 'router', 'component', 'state', 'effect', 'render',
    'module', 'package', 'build', 'script', 'testing', 'agile', 'sprint',
    'startup', 'product', 'design', 'system', 'kernel', 'proxy', 'token'
  ],
  code: [
    'const', 'let', 'async', 'await', 'return', 'import', 'export', 'default',
    'interface', 'type', 'function', 'SELECT', 'FROM', 'WHERE', 'ORDER',
    'INSERT', 'UPDATE', 'CREATE', 'TABLE', 'npm', 'git', 'push', 'pull',
    'docker', '=>', '===', '!==', '&&', '||', '[]', '{}', '()', 'true', 'false'
  ],
};

function generateWords(mode: WordMode, count = 45): string[] {
  const pool = WORD_POOLS[mode];
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    result.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return result;
}

export default function MonkeyTypePage() {
  const { gameRecords, updateGameRecord, addScore, addBadge } = useAppStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [duration, setDuration] = useState<DurationOption>(30);
  const [wordMode, setWordMode] = useState<WordMode>('uzbek');
  const [targetText, setTargetText] = useState<string>('');
  const [typed, setTyped] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [status, setStatus] = useState<'idle' | 'running' | 'finished'>('idle');
  const [xpEarned, setXpEarned] = useState<number>(0);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const resetTest = useCallback(
    (newDur?: DurationOption, newMode?: WordMode) => {
      const d = newDur ?? duration;
      const m = newMode ?? wordMode;
      setTargetText(generateWords(m, 55).join(' '));
      setTyped('');
      setTimeLeft(d);
      setStatus('idle');
      setXpEarned(0);
      setIsNewRecord(false);
      setTimeout(() => inputRef.current?.focus(), 40);
    },
    [duration, wordMode]
  );

  useEffect(() => {
    resetTest(duration, wordMode);
  }, [duration, wordMode, resetTest]);

  // Tab shortcut to restart quickly (just like Monkeytype)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        resetTest();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resetTest]);

  // Countdown timer
  useEffect(() => {
    if (status !== 'running') return;
    if (timeLeft <= 0) {
      setStatus('finished');

      // Calculate final WPM & accuracy
      let correctChars = 0;
      for (let i = 0; i < typed.length; i++) {
        if (typed[i] === targetText[i]) correctChars++;
      }
      const minutes = duration / 60;
      const wpm = Math.round(correctChars / 5 / minutes);
      const xp = Math.max(5, Math.min(40, Math.round(wpm / 2)));

      if (wpm > 0) {
        addScore(xp);
        setXpEarned(xp);
        if (wpm > (gameRecords.monkeyTypeWpm || 0)) {
          setIsNewRecord(true);
        }
        updateGameRecord('monkeyTypeWpm', wpm);
        if (wpm >= 35) {
          addBadge("O'yin chempioni");
        }
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [status, timeLeft, typed, targetText, duration, addScore, updateGameRecord, addBadge, gameRecords.monkeyTypeWpm]);

  const handleInputChange = (val: string) => {
    if (status === 'finished') return;
    if (status === 'idle' && val.length > 0) {
      setStatus('running');
    }

    // Append more words if approaching the end
    if (targetText.length - val.length < 40) {
      setTargetText((prev) => prev + ' ' + generateWords(wordMode, 30).join(' '));
    }

    setTyped(val);
  };

  // Live metrics
  const elapsedSec = Math.max(1, duration - timeLeft);
  let correctCount = 0;
  let errorCount = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === targetText[i]) correctCount++;
    else errorCount++;
  }

  const liveWpm =
    status === 'idle'
      ? 0
      : Math.round(correctCount / 5 / ((status === 'finished' ? duration : elapsedSec) / 60));
  const accuracy =
    typed.length === 0 ? 100 : Math.round((correctCount / typed.length) * 100);

  // Determine sliding window of text so long text scrolls smoothly
  const windowStart = Math.max(0, typed.length - 90);
  const visibleSlice = targetText.slice(windowStart, windowStart + 220);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      <Navbar />
      <AuthModal />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 flex flex-col justify-center space-y-8">
        {/* Top Bar: Title & Back */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/oyinlar"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              O&apos;yinlar markaziga qaytish
            </Link>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2.5 text-slate-900 dark:text-white">
              <Keyboard className="w-7 h-7 text-amber-500" />
              IT Type — Tez Yozish Arenasi
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-bold flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>Rekord: {mounted ? gameRecords.monkeyTypeWpm : 0} WPM</span>
            </div>
          </div>
        </div>

        {/* Monkeytype-style Mode Toolbar */}
        <div className="bg-white dark:bg-slate-900 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
          {/* Word Mode */}
          <div className="flex items-center gap-1 flex-wrap">
            {[
              { id: 'uzbek' as WordMode, label: "O'zbekcha" },
              { id: 'english-it' as WordMode, label: 'Inglizcha IT' },
              { id: 'code' as WordMode, label: 'Kod & Belgilar' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setWordMode(m.id)}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer',
                  wordMode === m.id
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                )}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Duration Options */}
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400 mr-1" />
            {([15, 30, 60] as DurationOption[]).map((sec) => (
              <button
                key={sec}
                onClick={() => setDuration(sec)}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer',
                  duration === sec
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                )}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>

        {/* ═══ ACTIVE TYPING BOX ═══ */}
        {status !== 'finished' ? (
          <div className="space-y-5">
            {/* Live Stats Row */}
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-6">
                <div className="text-3xl sm:text-4xl font-mono font-black text-amber-500">
                  {timeLeft}
                </div>
                <div className="text-sm font-mono font-bold text-slate-500 dark:text-slate-400">
                  WPM: <span className="text-slate-900 dark:text-white">{liveWpm}</span>
                </div>
                <div className="text-sm font-mono font-bold text-slate-500 dark:text-slate-400">
                  Aniqlik: <span className="text-emerald-600 dark:text-emerald-400">{accuracy}%</span>
                </div>
              </div>

              <button
                onClick={() => resetTest()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-amber-400 transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Qayta (Tab)
              </button>
            </div>

            {/* Typing Surface */}
            <div
              onClick={() => inputRef.current?.focus()}
              className="relative bg-white dark:bg-slate-900 rounded-3xl p-7 sm:p-10 border-2 border-slate-200 dark:border-slate-800 focus-within:border-amber-500/70 shadow-lg cursor-text transition-all min-h-[210px] flex flex-col justify-center"
            >
              <input
                ref={inputRef}
                type="text"
                value={typed}
                onChange={(e) => handleInputChange(e.target.value)}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="Matn yozish maydoni"
                className="absolute inset-0 opacity-0 w-full h-full cursor-text"
              />

              <div className="font-mono text-xl sm:text-2xl leading-[2.1] tracking-wide select-none break-words pointer-events-none">
                {visibleSlice.split('').map((ch, localIdx) => {
                  const globalIdx = windowStart + localIdx;
                  const isCursor = globalIdx === typed.length;
                  const typedChar = typed[globalIdx];

                  let cls = 'text-slate-400 dark:text-slate-600';
                  if (typedChar !== undefined) {
                    cls =
                      typedChar === ch
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400 bg-rose-500/15 rounded-sm';
                  }

                  return (
                    <span
                      key={globalIdx}
                      className={cn(
                        cls,
                        isCursor && 'border-l-2 border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white'
                      )}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>

              {status === 'idle' && (
                <p className="mt-5 text-xs text-slate-400 text-center animate-pulse">
                  Yozishni boshlash uchun istalgan harfni bosing...
                </p>
              )}
            </div>
          </div>
        ) : (
          /* ═══ FINISHED RESULT CARD ═══ */
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-6">
            <div className="flex flex-col items-center space-y-2">
              {isNewRecord && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-black">
                  <Flame className="w-3.5 h-3.5" />
                  Yangi Shaxsiy Rekord!
                </span>
              )}
              <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">
                Natija ({duration} soniya · {wordMode})
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-400 block mb-1">WPM</span>
                <span className="text-3xl sm:text-4xl font-black text-amber-500">{liveWpm}</span>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-400 block mb-1">Aniqlik</span>
                <span className="text-3xl sm:text-4xl font-black text-emerald-500">{accuracy}%</span>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-400 block mb-1">Belgilar</span>
                <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                  {correctCount}
                  <span className="text-sm text-rose-500">/{errorCount}</span>
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-400 block mb-1">Mukofot</span>
                <span className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">
                  +{xpEarned} XP
                </span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-center gap-3 flex-wrap">
              <button
                onClick={() => resetTest()}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Yana o&apos;ynash (Tab)
              </button>

              <Link
                href="/oyinlar"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-sm"
              >
                Boshqa o&apos;yinlar
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
