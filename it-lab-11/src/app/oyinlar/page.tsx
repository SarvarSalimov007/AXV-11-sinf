'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Gamepad2, Keyboard, Binary, Bug, Puzzle, Trophy,
  Play, RotateCcw, Clock, Zap, CheckCircle2, XCircle,
  Sparkles, Award, ArrowLeft, ArrowRight, ShieldAlert, Palette, Bot, Grid3X3, Network, Layers
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AuthModal } from '@/components/ui/AuthModal';
import { SnakeGame, CyberDefenseGame, HexColorGame, ReflexGame } from '@/components/games/ExtraGames';
import { WordleGame, PromptMasterGame } from '@/components/games/ProGames';
import { Game2048, PortDetectiveGame } from '@/components/games/ArcadeGames';
import { cn } from '@/lib/utils';

type GameId = 'hub' | 'typer' | 'binary' | 'bughunter' | 'memory' | 'snake' | 'cyber' | 'hex' | 'reflex' | 'wordle' | 'prompt' | 'g2048' | 'ports';

// ─── 1. CODE TYPER DATA ─────────────────────────────────────────────
const TYPER_SNIPPETS = [
  { lang: 'JavaScript', code: 'const sum = arr.reduce((a, b) => a + b, 0);' },
  { lang: 'SQL', code: 'SELECT ism, ball FROM oquvchilar WHERE ball >= 90;' },
  { lang: 'Git', code: 'git checkout -b feature/yangi-dizayn' },
  { lang: 'Docker', code: 'docker compose up -d --build' },
  { lang: 'Security', code: 'crypto.createHash("sha256").update(parol).digest("hex");' },
  { lang: 'Linux', code: 'chmod 755 deploy.sh && ./deploy.sh' },
  { lang: 'React', code: 'const [state, setState] = useState(false);' },
];

// ─── 2. BUG HUNTER DATA ─────────────────────────────────────────────
const BUG_QUESTIONS = [
  {
    id: 'b1',
    title: 'Shart operatoridagi xato',
    code: `let yosh = 17;\nif (yosh = 18) {\n  console.log("Kirish mumkin");\n}`,
    options: [
      "`=` o'rniga `===` taqqoslash operatori kerak",
      "`let` o'rniga `var` ishlatish shart edi",
      "`console.log` o'rniga `print` yozilishi kerak",
      "Kichik qavslar `()` olib tashlanishi kerak"
    ],
    correct: 0,
    explanation: "`yosh = 18` bu qiymat tayinlash, taqqoslash uchun `yosh === 18` yoziladi."
  },
  {
    id: 'b2',
    title: 'SQL Injection xavfi',
    code: `const query = "SELECT * FROM users WHERE name = '" + userInput + "'";\ndb.execute(query);`,
    options: [
      "`SELECT` so'zi kichik harfda yozilishi kerak",
      "Matnni to'g'ridan-to'g'ri ulash SQL Injection xavfini tug'diradi",
      "`db.execute` funksiyasi mavjud emas",
      "`WHERE` dan keyin nuqta-vergul qo'yish shart"
    ],
    correct: 1,
    explanation: "Foydalanuvchi kiritgan matnni SQL ga to'g'ridan-to'g'ri ulamasdan Prepared Statements (`?`) ishlatish kerak."
  },
  {
    id: 'b3',
    title: 'Massiv chegarasi xatosi (Off-by-one)',
    code: `const sonlar = [10, 20, 30];\nfor (let i = 0; i <= sonlar.length; i++) {\n  console.log(sonlar[i]);\n}`,
    options: [
      "`i = 0` o'rniga `i = 1` dan boshlash kerak",
      "`i++` o'rniga `i--` yozilishi lozim",
      "`<=` o'rniga `<` bo'lishi kerak, aks holda `undefined` chiqadi",
      "`sonlar.length` o'rniga `sonlar.size` yoziladi"
    ],
    correct: 2,
    explanation: "Indeks 0 dan `length - 1` gacha boradi, shuning uchun `i < sonlar.length` bo'lishi kerak."
  },
  {
    id: 'b4',
    title: 'O\'zgarmas qiymat xatosi',
    code: `const ball = 85;\nball = ball + 10;\nconsole.log(ball);`,
    options: [
      "`const` bilan e'lon qilingan o'zgaruvchini qayta tayinlab bo'lmaydi",
      "85 ga 10 ni qo'shib bo'lmaydi",
      "`console.log` birinchi qatorda turishi kerak",
      "`ball` o'rniga `score` deb nomlash shart"
    ],
    correct: 0,
    explanation: "Qiymati o'zgaradigan o'zgaruvchilar uchun `const` emas, `let` ishlatiladi."
  },
  {
    id: 'b5',
    title: 'Asinxron funksiya xatosi',
    code: `function malumotOl() {\n  const res = await fetch('/api/users');\n  return res.json();\n}`,
    options: [
      "`return` kalit so'zi ishlatilmasligi kerak",
      "`await` ishlatish uchun funksiya `async` deb belgilanishi shart",
      "`fetch` funksiyasi faqat rasmlar uchun ishlaydi",
      "`res.json()` o'rniga `res.text` yozilishi kerak"
    ],
    correct: 1,
    explanation: "`await` faqat `async function` ichida ishlaydi."
  },
  {
    id: 'b6',
    title: 'Kiberxavfsizlik: Parolni saqlash',
    code: `function royxatdanOtish(login, parol) {\n  db.users.insert({ login, password: parol });\n}`,
    options: [
      "Login ham xeshlanishi shart edi",
      "Parolni ochiq saqlamasdan SHA-256/bcrypt bilan xeshlash kerak",
      "`insert` o'rniga `delete` yozilishi kerak",
      "Parol faqat raqamlardan iborat bo'lishi kerak"
    ],
    correct: 1,
    explanation: "Parollar bazada hech qachon ochiq matn ko'rinishida saqlanmaydi!"
  }
];

// ─── 3. MEMORY MATCH DATA ───────────────────────────────────────────
const MEMORY_PAIRS = [
  { key: 'docker', a: 'Docker', b: 'Konteynerlash' },
  { key: 'sha', a: 'SHA-256', b: 'Bir tomonlama xesh' },
  { key: 'sql', a: 'SELECT *', b: 'SQL So\'rov' },
  { key: 'git', a: 'Git', b: 'Versiya nazorati' },
  { key: 'ssl', a: 'HTTPS / TLS', b: 'Shifrlangan aloqa' },
  { key: 'llm', a: 'LLM / Prompt', b: 'Sun\'iy Intellekt' },
];

interface MemoryCard {
  uid: string;
  pairKey: string;
  label: string;
  flipped: boolean;
  matched: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function OyinlarPage() {
  const { addScore, addBadge, gameRecords, updateGameRecord } = useAppStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [activeGame, setActiveGame] = useState<GameId>('hub');

  // ── GAME 1: CODE TYPER STATE ──
  const [typerIdx, setTyperIdx] = useState(0);
  const [typerInput, setTyperInput] = useState('');
  const [typerStartTime, setTyperStartTime] = useState<number | null>(null);
  const [typerDone, setTyperDone] = useState<{ wpm: number; accuracy: number; xp: number } | null>(null);
  const typerInputRef = useRef<HTMLInputElement>(null);

  const currentSnippet = TYPER_SNIPPETS[typerIdx];

  const startTyper = (idx?: number) => {
    const nextIdx = idx !== undefined ? idx : Math.floor(Math.random() * TYPER_SNIPPETS.length);
    setTyperIdx(nextIdx);
    setTyperInput('');
    setTyperStartTime(null);
    setTyperDone(null);
    setTimeout(() => typerInputRef.current?.focus(), 60);
  };

  const handleTyperChange = (val: string) => {
    if (typerDone) return;
    if (!typerStartTime && val.length > 0) {
      setTyperStartTime(Date.now());
    }
    setTyperInput(val);

    if (val === currentSnippet.code) {
      const elapsedMin = Math.max(0.05, (Date.now() - (typerStartTime || Date.now())) / 60000);
      const words = currentSnippet.code.length / 5;
      const wpm = Math.round(words / elapsedMin);
      const xp = wpm >= 45 ? 30 : 20;
      addScore(xp);
      addBadge("O'yin chempioni");
      updateGameRecord('codeTyperWpm', wpm);
      setTyperDone({ wpm, accuracy: 100, xp });
    }
  };

  // ── GAME 2: BINARY DECODER STATE ──
  const [binRunning, setBinRunning] = useState(false);
  const [binTime, setBinTime] = useState(45);
  const [binScore, setBinScore] = useState(0);
  const [binTarget, setBinTarget] = useState(13);
  const [binOptions, setBinOptions] = useState<number[]>([13, 9, 21, 5]);
  const [binFinished, setBinFinished] = useState(false);

  const generateBinaryRound = useCallback(() => {
    const num = Math.floor(Math.random() * 28) + 3; // 3..30
    const distractors = new Set<number>([num]);
    while (distractors.size < 4) {
      const candidate = Math.max(1, num + Math.floor(Math.random() * 13) - 6);
      distractors.add(candidate);
    }
    setBinTarget(num);
    setBinOptions(shuffle(Array.from(distractors)));
  }, []);

  const startBinary = () => {
    setBinScore(0);
    setBinTime(45);
    setBinFinished(false);
    setBinRunning(true);
    generateBinaryRound();
  };

  useEffect(() => {
    if (!binRunning || activeGame !== 'binary') return;
    if (binTime <= 0) {
      setBinRunning(false);
      setBinFinished(true);
      if (binScore > 0) {
        addScore(binScore * 5);
        updateGameRecord('binaryBest', binScore);
        if (binScore >= 5) addBadge("O'yin chempioni");
      }
      return;
    }
    const t = setInterval(() => setBinTime((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [binRunning, binTime, activeGame, binScore, addScore, updateGameRecord, addBadge]);

  const handleBinaryPick = (val: number) => {
    if (!binRunning) return;
    if (val === binTarget) {
      setBinScore((s) => s + 1);
    } else {
      setBinScore((s) => Math.max(0, s - 1));
    }
    generateBinaryRound();
  };

  // ── GAME 3: BUG HUNTER STATE ──
  const [bugIdx, setBugIdx] = useState(0);
  const [bugScore, setBugScore] = useState(0);
  const [bugPicked, setBugPicked] = useState<number | null>(null);
  const [bugDone, setBugDone] = useState(false);

  const activeBug = BUG_QUESTIONS[bugIdx];

  const startBugHunter = () => {
    setBugIdx(0);
    setBugScore(0);
    setBugPicked(null);
    setBugDone(false);
  };

  const handleBugPick = (optIdx: number) => {
    if (bugPicked !== null) return;
    setBugPicked(optIdx);
    if (optIdx === activeBug.correct) {
      setBugScore((s) => s + 1);
    }
  };

  const nextBug = () => {
    if (bugIdx < BUG_QUESTIONS.length - 1) {
      setBugIdx((i) => i + 1);
      setBugPicked(null);
    } else {
      setBugDone(true);
      const xp = bugScore * 10;
      if (xp > 0) addScore(xp);
      updateGameRecord('bugHunterBest', bugScore);
      if (bugScore >= 4) addBadge("O'yin chempioni");
    }
  };

  // ── GAME 4: MEMORY MATCH STATE ──
  const [memCards, setMemCards] = useState<MemoryCard[]>([]);
  const [memFlipped, setMemFlipped] = useState<number[]>([]);
  const [memMoves, setMemMoves] = useState(0);
  const [memWon, setMemWon] = useState(false);

  const startMemory = useCallback(() => {
    const deck: MemoryCard[] = [];
    MEMORY_PAIRS.forEach((p) => {
      deck.push({ uid: `${p.key}-a`, pairKey: p.key, label: p.a, flipped: false, matched: false });
      deck.push({ uid: `${p.key}-b`, pairKey: p.key, label: p.b, flipped: false, matched: false });
    });
    setMemCards(shuffle(deck));
    setMemFlipped([]);
    setMemMoves(0);
    setMemWon(false);
  }, []);

  const handleCardClick = (idx: number) => {
    if (memWon || memFlipped.length >= 2) return;
    if (memCards[idx].flipped || memCards[idx].matched) return;

    const updated = memCards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextFlipped = [...memFlipped, idx];
    setMemCards(updated);
    setMemFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = memMoves + 1;
      setMemMoves(nextMoves);
      const [i1, i2] = nextFlipped;
      if (updated[i1].pairKey === updated[i2].pairKey) {
        const matchedDeck = updated.map((c, i) =>
          i === i1 || i === i2 ? { ...c, matched: true } : c
        );
        setMemCards(matchedDeck);
        setMemFlipped([]);
        if (matchedDeck.every((c) => c.matched)) {
          setMemWon(true);
          addScore(35);
          updateGameRecord('memoryBestMoves', nextMoves);
          addBadge("O'yin chempioni");
        }
      } else {
        setTimeout(() => {
          setMemCards((prev) =>
            prev.map((c, i) => (i === i1 || i === i2 ? { ...c, flipped: false } : c))
          );
          setMemFlipped([]);
        }, 700);
      }
    }
  };

  const openGame = (id: GameId) => {
    setActiveGame(id);
    if (id === 'typer') startTyper(0);
    if (id === 'binary') startBinary();
    if (id === 'bughunter') startBugHunter();
    if (id === 'memory') startMemory();
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      <Navbar />
      <AuthModal />

      {/* Hero Header */}
      <section className="bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-900 text-white py-10 sm:py-14 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-6xl mx-auto relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-200 text-xs font-bold mb-3">
              <Gamepad2 className="w-4 h-4 text-cyan-400" />
              O&apos;yin orqali o&apos;rganing (+XP &amp; Rekordlar)
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              IT LAB 11 — Mini-O&apos;yinlar Markazi
            </h1>
            <p className="mt-2 text-sm text-purple-100/85 max-w-2xl">
              Tez yozish, ikkilik sanoq sistemasi, koddan xato topish va xotira o&apos;yinlari orqali IT bilimlaringizni mustahkamlang!
            </p>
          </div>

          {activeGame !== 'hub' && (
            <button
              onClick={() => {
                setBinRunning(false);
                setActiveGame('hub');
              }}
              className="self-start sm:self-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/20 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Barcha o&apos;yinlar
            </button>
          )}
        </div>
      </section>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10">
        {/* ═══ HUB ═══ */}
        {activeGame === 'hub' && (
          <div className="space-y-6">
            {/* Monkeytype Arena Banner */}
            <div className="bg-gradient-to-br from-slate-900 via-amber-950/70 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
              <div className="flex items-start gap-4">
                <div className="p-3.5 rounded-2xl bg-amber-500/20 border border-amber-400/30 text-amber-400 shrink-0">
                  <Keyboard className="w-8 h-8" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black uppercase">
                      Monkeytype Rejimi
                    </span>
                    <span className="text-xs font-mono text-amber-300 font-bold">
                      Rekord: {mounted ? gameRecords.monkeyTypeWpm : 0} WPM
                    </span>
                  </div>
                  <h2 className="text-xl font-black">
                    IT Type — Tez Yozish Arenasi (15s / 30s / 60s)
                  </h2>
                  <p className="text-sm text-slate-300 max-w-xl mt-1">
                    O&apos;zbekcha, Inglizcha IT va Kod &amp; Belgilar rejimlarida klaviaturada tez yozish bo&apos;yicha rekord o&apos;rnating!
                  </p>
                </div>
              </div>
              <Link
                href="/typing"
                className="shrink-0 px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/25 transition-all flex items-center gap-2"
              >
                Boshlash
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 1. Code Typer */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-blue-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3.5 rounded-2xl bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400">
                    <Keyboard className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Rekord: {mounted ? gameRecords.codeTyperWpm : 0} WPM
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  Code Typer (Tez Yozish Poygasi)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  Haqiqiy JavaScript, SQL, Git va Docker buyruqlarini xatosiz va tez yozing. Har bir tugallangan kod uchun +20..+30 XP!
                </p>
              </div>
              <button
                onClick={() => openGame('typer')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                O&apos;ynash
              </button>
            </div>

            {/* 2. Binary Decoder */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-emerald-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3.5 rounded-2xl bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Binary className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Rekord: {mounted ? gameRecords.binaryBest : 0} ball
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  Binary Decoder (0 va 1 O&apos;yini)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  45 soniya ichida ikkilik sanoq sistemasidagi (0 va 1) sonlarni o&apos;nlik songa tez aylantiring!
                </p>
              </div>
              <button
                onClick={() => openGame('binary')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                O&apos;ynash
              </button>
            </div>

            {/* 3. Bug Hunter */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-rose-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3.5 rounded-2xl bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400">
                    <Bug className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Rekord: {mounted ? gameRecords.bugHunterBest : 0} / {BUG_QUESTIONS.length}
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  Bug Hunter (Xatoni Top)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  Dastur kodlaridagi yashirin mantiqiy va kiberxavfsizlik xatolarini topib, tizimni qutqaring!
                </p>
              </div>
              <button
                onClick={() => openGame('bughunter')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-600 text-white font-bold text-sm shadow-lg shadow-rose-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                O&apos;ynash
              </button>
            </div>

            {/* 4. Memory Match */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-purple-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3.5 rounded-2xl bg-purple-100 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400">
                    <Puzzle className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Rekord: {mounted && gameRecords.memoryBestMoves !== null ? `${gameRecords.memoryBestMoves} yurish` : '—'}
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  IT Juftliklar (Memory Match)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  Yopiq kartochkalardan IT atamalari va ularning ma&apos;nolarini eng kam yurishda juftlab chiqing!
                </p>
              </div>
              <button
                onClick={() => openGame('memory')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-sm shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                O&apos;ynash
              </button>
            </div>

            {/* 5. IT Snake */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-emerald-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3.5 rounded-2xl bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Gamepad2 className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Rekord: {mounted ? gameRecords.snakeBest : 0} ball
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  🐍 IT Snake (Kiber Iloncha)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  Klassik iloncha o&apos;yini! Ma&apos;lumot paketlarini yig&apos;ing, devorlarga urilmang va +XP yig&apos;ing (kompyuter va telefon uchun).
                </p>
              </div>
              <button
                onClick={() => openGame('snake')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                O&apos;ynash
              </button>
            </div>

            {/* 6. Cyber Defense */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-cyan-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3.5 rounded-2xl bg-cyan-100 dark:bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
                    <ShieldAlert className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Rekord: {mounted ? gameRecords.cyberBest : 0} ta
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  ☄️ Kiber-Hujumdan Himoya
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  Osmondan tushayotgan DDoS, SQLi, XSS viruslarini serverga yetib kelmasidan oldin yozib yo&apos;q qiling!
                </p>
              </div>
              <button
                onClick={() => openGame('cyber')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-sm shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                O&apos;ynash
              </button>
            </div>

            {/* 7. Hex Color Hunter */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-pink-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3.5 rounded-2xl bg-pink-100 dark:bg-pink-500/15 text-pink-600 dark:text-pink-400">
                    <Palette className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Rekord: {mounted ? gameRecords.hexBest : 0} / 8
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  🎨 Hex Color Hunter (Dizayner Ko&apos;zi)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  CSS Hex rang kodiga qarab to&apos;g&apos;ri rangni toping — haqiqiy Frontend dasturchi va dizaynerlar uchun!
                </p>
              </div>
              <button
                onClick={() => openGame('hex')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold text-sm shadow-lg shadow-pink-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                O&apos;ynash
              </button>
            </div>

            {/* 8. Reflex Quiz */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-amber-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3.5 rounded-2xl bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <Zap className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Rekord: {mounted ? gameRecords.reflexBest : 0} / 10
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  ⚡ Tezkor Mantiq (To&apos;g&apos;ri / Xato)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  3 ta jon bilan JavaScript, SQL va Kiberxavfsizlik faktlari to&apos;g&apos;ri yoki xatoligini tezkor aniqlang!
                </p>
              </div>
              <button
                onClick={() => openGame('reflex')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                O&apos;ynash
              </button>
            </div>

            {/* 9. IT Wordle */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-emerald-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3.5 rounded-2xl bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Grid3X3 className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    G&apos;alaba: {mounted ? gameRecords.wordleWins || 0 : 0} ta
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  🟩 IT Wordle (So&apos;zni Top)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  6 ta urinishda yashirin 6 harfli IT atamasini (DOCKER, GITHUB, SERVER...) toping (+40 XP)!
                </p>
              </div>
              <button
                onClick={() => openGame('wordle')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                O&apos;ynash
              </button>
            </div>

            {/* 10. Prompt Master */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-indigo-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3.5 rounded-2xl bg-indigo-100 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                    <Bot className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Rekord: {mounted ? gameRecords.promptBest || 0 : 0} / 3
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  🤖 Prompt Ustasi (AI Simulyator)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  Sun&apos;iy Intellektdan eng sifatli natija olish uchun mukammal Rol, Kontekst va Formatni tanlang!
                </p>
              </div>
              <button
                onClick={() => openGame('prompt')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                O&apos;ynash
              </button>
            </div>

            {/* 11. IT 2048 */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-amber-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3.5 rounded-2xl bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <Layers className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Rekord: {mounted ? gameRecords.best2048 || 0 : 0} ball
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  🧱 IT 2048 (Bitlar Birlashuvi)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  2, 4, 8, 16... 2048 gacha xotira bloklarini birlashtiring va rekord o&apos;rnating!
                </p>
              </div>
              <button
                onClick={() => openGame('g2048')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                O&apos;ynash
              </button>
            </div>

            {/* 12. Port Detective */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-cyan-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3.5 rounded-2xl bg-cyan-100 dark:bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
                    <Network className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Rekord: {mounted ? gameRecords.portBest || 0 : 0} / 8
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  🌐 Tarmoq Portlari Detektivi
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  :22, :80, :443, :5432 kabi server portlari qaysi xizmatga tegishli ekanligini toping!
                </p>
              </div>
              <button
                onClick={() => openGame('ports')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold text-sm shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                O&apos;ynash
              </button>
            </div>
            </div>
          </div>
        )}

        {/* ═══ GAME 1: CODE TYPER ═══ */}
        {activeGame === 'typer' && (
          <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-lg space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                Til: {currentSnippet.lang}
              </span>
              <button
                onClick={() => startTyper()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Boshqa kod
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950 font-mono text-base sm:text-lg tracking-wide leading-relaxed border border-slate-800 select-none overflow-x-auto">
              {currentSnippet.code.split('').map((ch, idx) => {
                const typedCh = typerInput[idx];
                let color = 'text-slate-500';
                if (typedCh !== undefined) {
                  color = typedCh === ch ? 'text-emerald-400' : 'text-rose-400 bg-rose-950/80 underline';
                } else if (idx === typerInput.length) {
                  color = 'text-white bg-blue-600/70 rounded-sm';
                }
                return (
                  <span key={idx} className={color}>
                    {ch}
                  </span>
                );
              })}
            </div>

            <input
              ref={typerInputRef}
              type="text"
              value={typerInput}
              onChange={(e) => handleTyperChange(e.target.value)}
              placeholder="Yuqoridagi kodni shu yerga tez va aniq yozing..."
              className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />

            {typerDone && (
              <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-black text-lg text-emerald-800 dark:text-emerald-300">
                    Ajoyib! {typerDone.wpm} WPM tezlik! 🚀
                  </h3>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400">
                    Sizga +{typerDone.xp} XP qo&apos;shildi!
                  </p>
                </div>
                <button
                  onClick={() => startTyper((typerIdx + 1) % TYPER_SNIPPETS.length)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs cursor-pointer"
                >
                  Keyingi kod
                </button>
              </div>
            )}
          </div>
        )}

        {/* ═══ GAME 2: BINARY DECODER ═══ */}
        {activeGame === 'binary' && (
          <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-6">
            <div className="flex items-center justify-between">
              <span className="px-3.5 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-black text-sm">
                Ball: {binScore}
              </span>
              <span
                className={cn(
                  'px-3.5 py-1.5 rounded-xl font-mono font-black text-sm flex items-center gap-1.5',
                  binTime <= 10
                    ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 animate-pulse'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                )}
              >
                <Clock className="w-4 h-4" />
                {binTime}s
              </span>
            </div>

            {!binFinished ? (
              <>
                <div className="py-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Ushbu ikkilik son o&apos;nlikda nechiga teng?
                  </p>
                  <div className="text-4xl sm:text-5xl font-mono font-black tracking-widest text-blue-600 dark:text-cyan-400 bg-slate-100 dark:bg-slate-950 py-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                    {binTarget.toString(2).padStart(5, '0')}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {binOptions.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handleBinaryPick(opt)}
                      className="py-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white font-black text-xl transition-all border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="py-6 space-y-4">
                <Trophy className="w-14 h-14 text-amber-500 mx-auto" />
                <h3 className="text-2xl font-black">Vaqt tugadi! Natija: {binScore}</h3>
                <p className="text-sm text-slate-500">+{binScore * 5} XP hisobingizga qo&apos;shildi.</p>
                <button
                  onClick={startBinary}
                  className="px-6 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-sm cursor-pointer"
                >
                  Qayta o&apos;ynash
                </button>
              </div>
            )}
          </div>
        )}

        {/* ═══ GAME 3: BUG HUNTER ═══ */}
        {activeGame === 'bughunter' && (
          <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-lg space-y-6">
            {!bugDone ? (
              <>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-rose-600 dark:text-rose-400">
                    Topshiriq {bugIdx + 1} / {BUG_QUESTIONS.length}
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    To&apos;g&apos;ri: {bugScore}
                  </span>
                </div>

                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  🐛 {activeBug.title}
                </h3>

                <pre className="p-5 rounded-2xl bg-slate-950 text-cyan-300 font-mono text-xs sm:text-sm overflow-x-auto border border-slate-800">
                  <code>{activeBug.code}</code>
                </pre>

                <div className="space-y-2.5">
                  {activeBug.options.map((opt, idx) => {
                    const isPicked = bugPicked === idx;
                    const isCorrect = idx === activeBug.correct;
                    return (
                      <button
                        key={idx}
                        disabled={bugPicked !== null}
                        onClick={() => handleBugPick(idx)}
                        className={cn(
                          'w-full text-left p-4 rounded-2xl border-2 text-sm font-medium transition-all cursor-pointer',
                          bugPicked === null
                            ? 'border-slate-200 dark:border-slate-800 hover:border-blue-500'
                            : isCorrect
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                            : isPicked
                            ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                            : 'border-slate-200 dark:border-slate-800 opacity-50'
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {bugPicked !== null && (
                  <div className="space-y-4">
                    <p className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs sm:text-sm text-blue-800 dark:text-blue-200">
                      💡 {activeBug.explanation}
                    </p>
                    <button
                      onClick={nextBug}
                      className="px-6 py-3 rounded-2xl bg-blue-600 text-white font-bold text-sm cursor-pointer"
                    >
                      {bugIdx < BUG_QUESTIONS.length - 1 ? 'Keyingi kod' : 'Natijani ko\'rish'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-6 space-y-4">
                <Trophy className="w-16 h-16 text-amber-500 mx-auto" />
                <h3 className="text-2xl font-black">
                  Ov yakunlandi: {bugScore} / {BUG_QUESTIONS.length} xato topildi!
                </h3>
                <p className="text-sm text-slate-500">+{bugScore * 10} XP qo&apos;shildi.</p>
                <button
                  onClick={startBugHunter}
                  className="px-6 py-3 rounded-2xl bg-rose-600 text-white font-bold text-sm cursor-pointer"
                >
                  Qayta o&apos;ynash
                </button>
              </div>
            )}
          </div>
        )}

        {/* ═══ GAME 4: MEMORY MATCH ═══ */}
        {activeGame === 'memory' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-bold text-sm">Yurishlar soni: {memMoves}</span>
              <button
                onClick={startMemory}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Qayta aralashtirish
              </button>
            </div>

            {memWon && (
              <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-center space-y-2">
                <h3 className="font-black text-lg text-emerald-700 dark:text-emerald-300">
                  🎉 Tabriklaymiz! Barcha juftliklarni {memMoves} yurishda topdingiz! (+35 XP)
                </h3>
              </div>
            )}

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4">
              {memCards.map((card, idx) => {
                const show = card.flipped || card.matched;
                return (
                  <button
                    key={card.uid}
                    onClick={() => handleCardClick(idx)}
                    className={cn(
                      'h-24 sm:h-28 rounded-2xl border-2 font-bold text-xs sm:text-sm p-2 flex items-center justify-center text-center transition-all cursor-pointer select-none',
                      card.matched
                        ? 'bg-emerald-100 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                        : show
                        ? 'bg-blue-600 border-blue-500 text-white shadow-md'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-purple-400 text-slate-400'
                    )}
                  >
                    {show ? card.label : '?'}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ═══ GAME 5: IT SNAKE ═══ */}
        {activeGame === 'snake' && <SnakeGame />}

        {/* ═══ GAME 6: CYBER DEFENSE ═══ */}
        {activeGame === 'cyber' && <CyberDefenseGame />}

        {/* ═══ GAME 7: HEX COLOR HUNTER ═══ */}
        {activeGame === 'hex' && <HexColorGame />}

        {/* ═══ GAME 8: REFLEX QUIZ ═══ */}
        {activeGame === 'reflex' && <ReflexGame />}

        {/* ═══ GAME 9: IT WORDLE ═══ */}
        {activeGame === 'wordle' && <WordleGame />}

        {/* ═══ GAME 10: PROMPT MASTER ═══ */}
        {activeGame === 'prompt' && <PromptMasterGame />}

        {/* ═══ GAME 11: IT 2048 ═══ */}
        {activeGame === 'g2048' && <Game2048 />}

        {/* ═══ GAME 12: PORT DETECTIVE ═══ */}
        {activeGame === 'ports' && <PortDetectiveGame />}
      </main>

      <Footer />
    </div>
  );
}
