'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  RotateCcw, Trophy, Sparkles, CheckCircle2, Delete,
  CornerDownLeft, Bot, Lightbulb
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { playSound } from '@/lib/sound';
import { cn } from '@/lib/utils';

// ═══════════════════════════════════════════════════════════════════
// 1. IT WORDLE (6-HARFLI IT SO'ZINI TOP)
// ═══════════════════════════════════════════════════════════════════
const WORDLE_LIST = [
  { word: 'DOCKER', hint: 'Konteynerlash texnologiyasi' },
  { word: 'GITHUB', hint: 'Kodlarni saqlovchi bulutli platforma' },
  { word: 'SERVER', hint: 'So\'rovlarga javob beruvchi kuchli kompyuter' },
  { word: 'CLIENT', hint: 'Serverga so\'rov yuboruvchi brauzer yoki ilova' },
  { word: 'SCRIPT', hint: 'Buyruqlar ketma-ketligi yozilgan kod fayli' },
  { word: 'ROUTER', hint: 'Tarmoq paketlarini yo\'naltiruvchi qurilma' },
  { word: 'PYTHON', hint: 'AI va backendda mashhur dasturlash tili' },
  { word: 'CRYPTO', hint: 'Ma\'lumotlarni shifrlash fani' },
  { word: 'BRANCH', hint: 'Git dagi mustaqil ishchi tarmoq' },
  { word: 'DEPLOY', hint: 'Loyihani jonli serverga chiqarish' },
  { word: 'SCHEMA', hint: 'Ma\'lumotlar bazasi jadval tuzilmasi' },
  { word: 'PROMPT', hint: 'Sun\'iy intellektga beriladigan aniq topshiriq' },
];

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DEL'],
];

type LetterState = 'correct' | 'present' | 'absent' | 'empty';

function evaluateGuess(guess: string, target: string): LetterState[] {
  const res: LetterState[] = Array(6).fill('absent');
  const targetChars = target.split('');
  const used = Array(6).fill(false);

  // First pass: exact matches
  for (let i = 0; i < 6; i++) {
    if (guess[i] === targetChars[i]) {
      res[i] = 'correct';
      used[i] = true;
    }
  }
  // Second pass: present elsewhere
  for (let i = 0; i < 6; i++) {
    if (res[i] === 'correct') continue;
    const foundIdx = targetChars.findIndex((ch, idx) => ch === guess[i] && !used[idx]);
    if (foundIdx !== -1) {
      res[i] = 'present';
      used[foundIdx] = true;
    }
  }
  return res;
}

export function WordleGame() {
  const { addScore, addBadge, updateGameRecord, gameRecords, soundEnabled } = useAppStore();
  const [targetObj, setTargetObj] = useState(WORDLE_LIST[0]);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [showHint, setShowHint] = useState(false);

  const startNew = useCallback(() => {
    const pick = WORDLE_LIST[Math.floor(Math.random() * WORDLE_LIST.length)];
    setTargetObj(pick);
    setGuesses([]);
    setCurrent('');
    setStatus('playing');
    setShowHint(false);
  }, []);

  useEffect(() => {
    startNew();
  }, [startNew]);

  const handleKey = useCallback(
    (key: string) => {
      if (status !== 'playing') return;
      if (key === 'DEL' || key === 'BACKSPACE') {
        playSound('click', soundEnabled);
        setCurrent((c) => c.slice(0, -1));
        return;
      }
      if (key === 'ENTER') {
        if (current.length < 6) {
          playSound('error', soundEnabled);
          return;
        }
        const nextGuesses = [...guesses, current];
        setGuesses(nextGuesses);
        setCurrent('');

        if (current === targetObj.word) {
          setStatus('won');
          playSound('win', soundEnabled);
          addScore(40);
          updateGameRecord('wordleWins', (gameRecords.wordleWins || 0) + 1);
          addBadge("O'yin chempioni");
        } else if (nextGuesses.length >= 6) {
          setStatus('lost');
          playSound('error', soundEnabled);
        } else {
          playSound('success', soundEnabled);
        }
        return;
      }
      if (/^[A-Z]$/.test(key) && current.length < 6) {
        playSound('click', soundEnabled);
        setCurrent((c) => c + key);
      }
    },
    [status, current, guesses, targetObj.word, soundEnabled, addScore, updateGameRecord, gameRecords.wordleWins, addBadge]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toUpperCase();
      if (k === 'ENTER' || k === 'BACKSPACE' || /^[A-Z]$/.test(k)) {
        e.preventDefault();
        handleKey(k);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey]);

  // Compute keyboard letter states
  const keyStates: Record<string, LetterState> = {};
  guesses.forEach((g) => {
    const evals = evaluateGuess(g, targetObj.word);
    g.split('').forEach((ch, idx) => {
      const prev = keyStates[ch];
      const next = evals[idx];
      if (next === 'correct') keyStates[ch] = 'correct';
      else if (next === 'present' && prev !== 'correct') keyStates[ch] = 'present';
      else if (!prev) keyStates[ch] = 'absent';
    });
  });

  return (
    <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-lg space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            🟩 IT Wordle (6 Harfli Atama)
          </h2>
          <p className="text-xs text-slate-500">
            G&apos;alabalar: {gameRecords.wordleWins || 0} ta · 6 ta urinishda toping (+40 XP)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHint((h) => !h)}
            className="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            Maslahat
          </button>
          <button
            onClick={startNew}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Yangi so&apos;z
          </button>
        </div>
      </div>

      {showHint && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 text-center font-semibold">
          💡 Izoh: {targetObj.hint}
        </div>
      )}

      {/* 6x6 Grid */}
      <div className="grid grid-rows-6 gap-2 max-w-[300px] mx-auto">
        {Array.from({ length: 6 }).map((_, rIdx) => {
          const isPast = rIdx < guesses.length;
          const isActive = rIdx === guesses.length && status === 'playing';
          const rowStr = isPast ? guesses[rIdx] : isActive ? current : '';
          const evals = isPast ? evaluateGuess(rowStr, targetObj.word) : null;

          return (
            <div key={rIdx} className="grid grid-cols-6 gap-2">
              {Array.from({ length: 6 }).map((__, cIdx) => {
                const ch = rowStr[cIdx] || '';
                const st = evals ? evals[cIdx] : 'empty';
                return (
                  <div
                    key={cIdx}
                    className={cn(
                      'aspect-square rounded-xl border-2 flex items-center justify-center font-mono font-black text-lg sm:text-xl select-none transition-all',
                      st === 'correct'
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : st === 'present'
                        ? 'bg-amber-500 border-amber-500 text-white'
                        : st === 'absent'
                        ? 'bg-slate-600 border-slate-600 text-white'
                        : ch
                        ? 'border-blue-500 text-slate-900 dark:text-white bg-blue-50/40 dark:bg-blue-950/30'
                        : 'border-slate-200 dark:border-slate-800 text-slate-400'
                    )}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {status !== 'playing' && (
        <div
          className={cn(
            'p-4 rounded-2xl text-center space-y-2 border',
            status === 'won'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700'
          )}
        >
          <p className="font-black text-base">
            {status === 'won'
              ? `🎉 Barakalla! "${targetObj.word}" so'zini topdingiz! (+40 XP)`
              : `Afsus! Yashirin so'z "${targetObj.word}" edi.`}
          </p>
          <button
            onClick={startNew}
            className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs cursor-pointer"
          >
            Keyingi so&apos;z
          </button>
        </div>
      )}

      {/* On-Screen Keyboard */}
      <div className="space-y-1.5 pt-2">
        {KEYBOARD_ROWS.map((row, i) => (
          <div key={i} className="flex justify-center gap-1">
            {row.map((k) => {
              const st = keyStates[k];
              const isAction = k === 'ENTER' || k === 'DEL';
              return (
                <button
                  key={k}
                  onClick={() => handleKey(k)}
                  className={cn(
                    'h-10 rounded-lg font-bold text-xs transition-all cursor-pointer flex items-center justify-center',
                    isAction ? 'px-2.5 sm:px-3 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white' : 'w-8 sm:w-9',
                    !isAction &&
                      (st === 'correct'
                        ? 'bg-emerald-500 text-white'
                        : st === 'present'
                        ? 'bg-amber-500 text-white'
                        : st === 'absent'
                        ? 'bg-slate-500 text-white opacity-60'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700')
                  )}
                >
                  {k === 'DEL' ? <Delete className="w-4 h-4" /> : k === 'ENTER' ? <CornerDownLeft className="w-4 h-4" /> : k}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 2. PROMPT USTASI (AI PROMPT ENGINEERING SIMULYATORI)
// ═══════════════════════════════════════════════════════════════════
const PROMPT_SCENARIOS = [
  {
    id: 'p1',
    task: '11-sinf o\'quvchilari uchun React useState mavzusida 3 ta misolli o\'zbekcha dars rejasini tuzish',
    options: [
      {
        label: 'Menga React haqida nimadir yozib ber.',
        quality: 30,
        aiReply: 'React — bu JavaScript kutubxonasi... (juda umumiy va zerikarli javob)',
      },
      {
        label:
          'Rol: Tajribali IT ustoz. Kontekst: 11-sinf o\'quvchilari uchun. Cheklov: Faqat o\'zbek tilida, sodda tilda. Format: 3 ta kodli misol va xulosa.',
        quality: 100,
        aiReply: '✅ Ajoyib dars rejasi: 1) Hisoblagich misoli, 2) Matn kiritish, 3) Dark/Light rejim. Har biri izohli va tushunarli!',
      },
      {
        label: 'useState kodini ber tezroq!!!',
        quality: 45,
        aiReply: 'const [x, setX] = useState(0); (tushuntirishsiz va o\'zbekcha izohlarsiz javob)',
      },
    ],
  },
  {
    id: 'p2',
    task: 'Elektron kundalik loyihasidagi SQL Injection xatosini topib tuzatish',
    options: [
      {
        label:
          'Rol: Kiberxavfsizlik muhandisi. Kontekst: Node.js + PostgreSQL login so\'rovi. Vazifa: SQLi zaifligini ko\'rsat va Prepared Statement yechimini ber.',
        quality: 100,
        aiReply: '🛡️ Zaiflik aniqlandi! `$1, $2` parametrlashtirilgan so\'rovga o\'tkazildi va xavf 100% bartaraf etildi.',
      },
      {
        label: 'Mening saytimni xakerlardan saqla.',
        quality: 25,
        aiReply: 'Antivirus o\'rnating va parolni uzun qiling... (kodga oid aniq yechim yo\'q)',
      },
      {
        label: 'SQL nima va nega kerak?',
        quality: 20,
        aiReply: 'SQL — Structured Query Language... (vazifaga umuman aloqasi yo\'q)',
      },
    ],
  },
  {
    id: 'p3',
    task: 'Maktab Startup MVP g\'oyasi uchun investorlarga 60 soniyalik Pitch nutq yozish',
    options: [
      {
        label: 'Startap haqida 10 betlik insho yoz.',
        quality: 30,
        aiReply: '10 betlik uzun matn chiqdi — investorlar 60 soniyada o\'qib ulgurmaydi!',
      },
      {
        label:
          'Rol: Startap mentori. Kontekst: Maktab oshxonasi navbatini kamaytiruvchi ilova. Cheklov: 120 so\'zgacha. Format: Muammo -> Yechim -> Foyda.',
        quality: 100,
        aiReply: '🚀 Mukammal 60 soniyalik Elevator Pitch tayyor: Muammo aniq, ilova yechimi lo\'nda va natijalar raqamlarda!',
      },
      {
        label: 'Menga pul kerak, matn yoz.',
        quality: 15,
        aiReply: 'Kechirasiz, qaysi loyiha haqida gap ketayotgani noma\'lum.',
      },
    ],
  },
];

export function PromptMasterGame() {
  const { addScore, addBadge, updateGameRecord, gameRecords, soundEnabled } = useAppStore();
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const scenario = PROMPT_SCENARIOS[idx];

  const handlePick = (oIdx: number) => {
    if (picked !== null) return;
    setPicked(oIdx);
    const q = scenario.options[oIdx].quality;
    if (q === 100) {
      playSound('success', soundEnabled);
      setScore((s) => s + 1);
    } else {
      playSound('error', soundEnabled);
    }
  };

  const handleNext = () => {
    if (idx < PROMPT_SCENARIOS.length - 1) {
      setIdx((i) => i + 1);
      setPicked(null);
    } else {
      setDone(true);
      const xp = score * 15;
      if (xp > 0) addScore(xp);
      updateGameRecord('promptBest', score);
      if (score >= 2) {
        playSound('win', soundEnabled);
        addBadge("O'yin chempioni");
      }
    }
  };

  const restart = () => {
    setIdx(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-lg space-y-5">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
          <Bot className="w-4 h-4" />
          Vazifa {idx + 1} / {PROMPT_SCENARIOS.length}
        </span>
        <span className="text-slate-500">Rekord: {gameRecords.promptBest || 0}/3</span>
      </div>

      {!done ? (
        <>
          <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
            <span className="text-[11px] font-bold uppercase text-indigo-600 dark:text-indigo-400 block mb-1">
              Maqsad:
            </span>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              {scenario.task}
            </h3>
          </div>

          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            AI dan eng sifatli natija olish uchun qaysi Promptni tanlaysiz?
          </p>

          <div className="space-y-3">
            {scenario.options.map((opt, oIdx) => {
              const isPicked = picked === oIdx;
              const isBest = opt.quality === 100;
              return (
                <button
                  key={oIdx}
                  disabled={picked !== null}
                  onClick={() => handlePick(oIdx)}
                  className={cn(
                    'w-full text-left p-4 rounded-2xl border-2 text-xs sm:text-sm font-medium transition-all cursor-pointer',
                    picked === null
                      ? 'border-slate-200 dark:border-slate-800 hover:border-indigo-500'
                      : isBest
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                      : isPicked
                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40'
                      : 'border-slate-200 dark:border-slate-800 opacity-50'
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-950 text-cyan-300 font-mono text-xs border border-slate-800">
                <span className="text-slate-400 block mb-1">AI Javobi (Sifat: {scenario.options[picked].quality}%):</span>
                {scenario.options[picked].aiReply}
              </div>
              <button
                onClick={handleNext}
                className="px-6 py-3 rounded-2xl bg-indigo-600 text-white font-bold text-sm cursor-pointer"
              >
                {idx < PROMPT_SCENARIOS.length - 1 ? 'Keyingi vazifa' : 'Natijani ko\'rish'}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-6 space-y-4">
          <Trophy className="w-14 h-14 text-amber-500 mx-auto" />
          <h3 className="text-2xl font-black">
            Natija: {score} / {PROMPT_SCENARIOS.length} ta mukammal Prompt! (+{score * 15} XP)
          </h3>
          <button
            onClick={restart}
            className="px-6 py-3 rounded-2xl bg-indigo-600 text-white font-bold text-sm cursor-pointer"
          >
            Qayta o&apos;ynash
          </button>
        </div>
      )}
    </div>
  );
}
