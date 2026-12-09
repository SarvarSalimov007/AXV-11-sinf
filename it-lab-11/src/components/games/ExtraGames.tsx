'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play, RotateCcw, Trophy, Heart, ArrowUp, ArrowDown,
  ArrowLeft, ArrowRight, ShieldAlert, Palette, Zap, CheckCircle2, XCircle
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';

// ═══════════════════════════════════════════════════════════════════
// 1. IT SNAKE (KIBER ILONCHA)
// ═══════════════════════════════════════════════════════════════════
const GRID_SIZE = 16;
type Point = { x: number; y: number };

export function SnakeGame() {
  const { addScore, addBadge, updateGameRecord, gameRecords } = useAppStore();
  const [snake, setSnake] = useState<Point[]>([
    { x: 8, y: 8 },
    { x: 7, y: 8 },
    { x: 6, y: 8 },
  ]);
  const [food, setFood] = useState<Point>({ x: 12, y: 8 });
  const [dir, setDir] = useState<Point>({ x: 1, y: 0 });
  const dirRef = useRef<Point>({ x: 1, y: 0 });
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  const spawnFood = useCallback((currentSnake: Point[]): Point => {
    let pt: Point;
    do {
      pt = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (currentSnake.some((s) => s.x === pt.x && s.y === pt.y));
    return pt;
  }, []);

  const startGame = () => {
    const init = [
      { x: 8, y: 8 },
      { x: 7, y: 8 },
      { x: 6, y: 8 },
    ];
    setSnake(init);
    setFood(spawnFood(init));
    dirRef.current = { x: 1, y: 0 };
    setDir({ x: 1, y: 0 });
    setScore(0);
    setGameOver(false);
    setRunning(true);
  };

  const changeDir = useCallback((nx: number, ny: number) => {
    const cur = dirRef.current;
    if (cur.x + nx === 0 && cur.y + ny === 0) return; // prevent 180° reverse
    dirRef.current = { x: nx, y: ny };
    setDir({ x: nx, y: ny });
  }, []);

  useEffect(() => {
    if (!running) return;
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') changeDir(0, -1);
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') changeDir(0, 1);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') changeDir(-1, 0);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') changeDir(1, 0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [running, changeDir]);

  useEffect(() => {
    if (!running) return;
    const speed = Math.max(75, 150 - score * 2);
    const interval = setInterval(() => {
      setSnake((prev) => {
        const d = dirRef.current;
        const head = { x: prev[0].x + d.x, y: prev[0].y + d.y };

        // Wall or self collision
        if (
          head.x < 0 ||
          head.x >= GRID_SIZE ||
          head.y < 0 ||
          head.y >= GRID_SIZE ||
          prev.some((s) => s.x === head.x && s.y === head.y)
        ) {
          setRunning(false);
          setGameOver(true);
          if (score > 0) {
            addScore(score * 3);
            updateGameRecord('snakeBest', score);
            if (score >= 8) addBadge("O'yin chempioni");
          }
          return prev;
        }

        const next = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          setScore((s) => s + 1);
          setFood(spawnFood(next));
        } else {
          next.pop();
        }
        return next;
      });
    }, speed);
    return () => clearInterval(interval);
  }, [running, food, score, spawnFood, addScore, updateGameRecord, addBadge]);

  return (
    <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-lg space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            🐍 IT Snake (Kiber Iloncha)
          </h2>
          <p className="text-xs text-slate-500">
            Rekord: {gameRecords.snakeBest} ta paket · Strelka yoki WASD bilan boshqaring
          </p>
        </div>
        <span className="px-4 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-black text-sm">
          Ball: {score}
        </span>
      </div>

      {/* Grid */}
      <div
        className="mx-auto bg-slate-950 rounded-2xl p-2 border-2 border-slate-800 grid gap-0.5 relative"
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          width: 'min(100%, 360px)',
          aspectRatio: '1 / 1',
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const isHead = snake[0].x === x && snake[0].y === y;
          const isBody = snake.slice(1).some((s) => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;
          return (
            <div
              key={i}
              className={cn(
                'rounded-sm transition-colors',
                isHead
                  ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50'
                  : isBody
                  ? 'bg-emerald-600/80'
                  : isFood
                  ? 'bg-amber-400 animate-pulse rounded-full'
                  : 'bg-slate-900/60'
              )}
            />
          );
        })}

        {(!running || gameOver) && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-4 text-center space-y-3">
            {gameOver && (
              <>
                <Trophy className="w-10 h-10 text-amber-400" />
                <p className="text-lg font-black text-white">
                  O&apos;yin tugadi! Ball: {score} (+{score * 3} XP)
                </p>
              </>
            )}
            <button
              onClick={startGame}
              className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {gameOver ? "Qayta o'ynash" : 'Boshlash'}
            </button>
          </div>
        )}
      </div>

      {/* On-screen Mobile Controls */}
      <div className="flex flex-col items-center gap-1.5 pt-1">
        <button
          onClick={() => changeDir(0, -1)}
          className="w-12 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center active:bg-blue-600 active:text-white cursor-pointer"
          aria-label="Yuqoriga"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => changeDir(-1, 0)}
            className="w-12 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center active:bg-blue-600 active:text-white cursor-pointer"
            aria-label="Chapga"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => changeDir(0, 1)}
            className="w-12 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center active:bg-blue-600 active:text-white cursor-pointer"
            aria-label="Pastga"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            onClick={() => changeDir(1, 0)}
            className="w-12 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center active:bg-blue-600 active:text-white cursor-pointer"
            aria-label="O'ngga"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 2. CYBER DEFENSE (KIBER-HUJUMDAN HIMOYA)
// ═══════════════════════════════════════════════════════════════════
const THREAT_WORDS = [
  'sqli', 'xss', 'ddos', 'trojan', 'phish', 'worm', 'brute',
  'virus', 'botnet', 'spam', 'hack', 'leak', 'root', 'port', 'hash'
];

interface Meteor {
  id: number;
  word: string;
  x: number;
  y: number;
}

export function CyberDefenseGame() {
  const { addScore, addBadge, updateGameRecord, gameRecords } = useAppStore();
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [meteors, setMeteors] = useState<Meteor[]>([]);
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const startGame = () => {
    setScore(0);
    setLives(3);
    setMeteors([{ id: 1, word: 'ddos', x: 45, y: 5 }]);
    setInput('');
    setGameOver(false);
    setRunning(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // Spawn & Move meteors
  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => {
      setMeteors((prev) => {
        const speed = 2.2 + Math.min(3.5, score * 0.15);
        const moved = prev.map((m) => ({ ...m, y: m.y + speed }));
        const hitBottom = moved.filter((m) => m.y >= 88);
        if (hitBottom.length > 0) {
          setLives((l) => {
            const nextL = l - hitBottom.length;
            if (nextL <= 0) {
              setRunning(false);
              setGameOver(true);
            }
            return Math.max(0, nextL);
          });
        }
        const surviving = moved.filter((m) => m.y < 88);
        if (surviving.length < 3 && Math.random() < 0.25) {
          surviving.push({
            id: Date.now() + Math.random(),
            word: THREAT_WORDS[Math.floor(Math.random() * THREAT_WORDS.length)],
            x: 10 + Math.floor(Math.random() * 72),
            y: 0,
          });
        }
        return surviving;
      });
    }, 150);
    return () => clearInterval(tick);
  }, [running, score]);

  useEffect(() => {
    if (gameOver && score > 0) {
      addScore(score * 4);
      updateGameRecord('cyberBest', score);
      if (score >= 8) addBadge("O'yin chempioni");
    }
  }, [gameOver, score, addScore, updateGameRecord, addBadge]);

  const handleType = (val: string) => {
    const clean = val.trim().toLowerCase();
    const match = meteors.find((m) => m.word === clean);
    if (match) {
      setMeteors((prev) => prev.filter((m) => m.id !== match.id));
      setScore((s) => s + 1);
      setInput('');
    } else {
      setInput(val);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-lg space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            ☄️ Kiber-Hujumdan Himoya
          </h2>
          <p className="text-xs text-slate-500">
            Rekord: {gameRecords.cyberBest} ta · Yiqilayotgan virus so&apos;zini yozib yo&apos;q qiling!
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Heart
                key={idx}
                className={cn(
                  'w-5 h-5 transition-all',
                  idx < lives ? 'text-rose-500 fill-rose-500' : 'text-slate-300 dark:text-slate-700'
                )}
              />
            ))}
          </div>
          <span className="px-3.5 py-1.5 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-black text-sm">
            Ball: {score}
          </span>
        </div>
      </div>

      {/* Sky Arena */}
      <div className="relative h-72 rounded-2xl bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 border-2 border-slate-800 overflow-hidden">
        {meteors.map((m) => (
          <div
            key={m.id}
            style={{ left: `${m.x}%`, top: `${m.y}%` }}
            className="absolute px-3 py-1 rounded-full bg-rose-600/90 border border-rose-400 text-white font-mono text-xs font-black shadow-lg shadow-rose-500/30"
          >
            ☄️ {m.word}
          </div>
        ))}

        {/* Server Shield Base */}
        <div className="absolute bottom-0 inset-x-0 h-8 bg-blue-600/20 border-t border-cyan-400/40 flex items-center justify-center text-[11px] font-mono text-cyan-300 font-bold">
          🛡️ IT LAB 11 SERVER HIMOYA CHIZIG&apos;I
        </div>

        {(!running || gameOver) && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center space-y-3 z-10">
            {gameOver ? (
              <>
                <ShieldAlert className="w-12 h-12 text-rose-500" />
                <p className="text-lg font-black text-white">
                  Serverga hujum o&apos;tdi! Ball: {score} (+{score * 4} XP)
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-300 max-w-sm">
                Yiqilayotgan kiber-xavflarni serverga yetib kelmasidan oldin klaviaturada yozib zararsizlantiring!
              </p>
            )}
            <button
              onClick={startGame}
              className="px-6 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {gameOver ? "Qayta himoyalanish" : 'Himoyani Boshlash'}
            </button>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="text"
        disabled={!running}
        value={input}
        onChange={(e) => handleType(e.target.value)}
        placeholder="Virus so'zini shu yerga yozing (masalan: ddos)..."
        className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 3. HEX COLOR HUNTER (DIZAYNER KO'ZI)
// ═══════════════════════════════════════════════════════════════════
function randomHex(): string {
  const hex = Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, '0')
    .toUpperCase();
  return `#${hex}`;
}

export function HexColorGame() {
  const { addScore, addBadge, updateGameRecord, gameRecords } = useAppStore();
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState('#3B82F6');
  const [choices, setChoices] = useState<string[]>(['#3B82F6', '#EF4444', '#10B981', '#F59E0B']);
  const [picked, setPicked] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const setupRound = useCallback(() => {
    const t = randomHex();
    const arr = [t, randomHex(), randomHex(), randomHex()].sort(() => Math.random() - 0.5);
    setTarget(t);
    setChoices(arr);
    setPicked(null);
  }, []);

  useEffect(() => {
    setupRound();
  }, [setupRound]);

  const handlePick = (c: string) => {
    if (picked) return;
    setPicked(c);
    const nextScore = c === target ? score + 1 : score;
    if (c === target) setScore(nextScore);

    setTimeout(() => {
      if (round < 8) {
        setRound((r) => r + 1);
        setupRound();
      } else {
        setFinished(true);
        if (nextScore > 0) {
          addScore(nextScore * 5);
          updateGameRecord('hexBest', nextScore);
          if (nextScore >= 6) addBadge("O'yin chempioni");
        }
      }
    }, 650);
  };

  const restart = () => {
    setRound(1);
    setScore(0);
    setFinished(false);
    setupRound();
  };

  return (
    <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-6">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-slate-500">Raund: {round} / 8 · Rekord: {gameRecords.hexBest}/8</span>
        <span className="text-emerald-600 dark:text-emerald-400">Ball: {score}</span>
      </div>

      {!finished ? (
        <>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Ushbu CSS Hex rang kodi qaysi kvadratga mos?
            </p>
            <div className="inline-block px-6 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 font-mono text-2xl sm:text-3xl font-black text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800">
              {target}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {choices.map((c) => {
              const isRight = c === target;
              const isSelected = picked === c;
              return (
                <button
                  key={c}
                  onClick={() => handlePick(c)}
                  style={{ backgroundColor: c }}
                  className={cn(
                    'h-28 rounded-2xl border-4 transition-all flex items-center justify-center shadow-md cursor-pointer',
                    picked === null
                      ? 'border-white dark:border-slate-800 hover:scale-105'
                      : isRight
                      ? 'border-emerald-400 scale-105'
                      : isSelected
                      ? 'border-rose-500 opacity-60'
                      : 'border-transparent opacity-40'
                  )}
                >
                  {picked && (
                    <span className="px-2.5 py-1 rounded-lg bg-black/70 text-white font-mono text-xs font-bold">
                      {c}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="py-6 space-y-4">
          <Trophy className="w-14 h-14 text-amber-500 mx-auto" />
          <h3 className="text-2xl font-black">
            Natija: {score} / 8 to&apos;g&apos;ri rang! (+{score * 5} XP)
          </h3>
          <button
            onClick={restart}
            className="px-6 py-3 rounded-2xl bg-blue-600 text-white font-bold text-sm cursor-pointer"
          >
            Qayta o&apos;ynash
          </button>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 4. REFLEX OUTPUT QUIZ (TEZKOR MANTIQIY REAKSIYA)
// ═══════════════════════════════════════════════════════════════════
const REFLEX_CARDS = [
  { q: 'typeof [] === "object"', ans: true },
  { q: '"5" + 3 === 8', ans: false },
  { q: 'Boolean("0") === true', ans: true },
  { q: 'HTTPS ma\'lumotlarni shifrlaydi', ans: true },
  { q: 'SHA-256 xeshini orqaga qaytarib ochsa bo\'ladi', ans: false },
  { q: 'SQL da jadvaldan o\'qish: SELECT', ans: true },
  { q: 'Docker konteyneri alohida to\'liq OS o\'rnatadi', ans: false },
  { q: '1010 (ikilik) === 10 (o\'nlik)', ans: true },
  { q: 'const o\'zgaruvchini qayta tayinlash mumkin', ans: false },
  { q: 'GitHub — lokal fayl tizimi (internetsiz)', ans: false },
];

export function ReflexGame() {
  const { addScore, addBadge, updateGameRecord, gameRecords } = useAppStore();
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [finished, setFinished] = useState(false);

  const card = REFLEX_CARDS[idx];

  const handleAnswer = (choice: boolean) => {
    if (finished) return;
    const isCorrect = choice === card.ans;
    const nextScore = isCorrect ? score + 1 : score;
    const nextLives = isCorrect ? lives : lives - 1;
    setScore(nextScore);
    setLives(nextLives);

    if (nextLives <= 0 || idx >= REFLEX_CARDS.length - 1) {
      setFinished(true);
      if (nextScore > 0) {
        addScore(nextScore * 5);
        updateGameRecord('reflexBest', nextScore);
        if (nextScore >= 7) addBadge("O'yin chempioni");
      }
    } else {
      setIdx((i) => i + 1);
    }
  };

  const restart = () => {
    setIdx(0);
    setScore(0);
    setLives(3);
    setFinished(false);
  };

  return (
    <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <Heart
              key={i}
              className={cn(
                'w-5 h-5',
                i < lives ? 'text-rose-500 fill-rose-500' : 'text-slate-300 dark:text-slate-700'
              )}
            />
          ))}
        </div>
        <span className="text-xs font-bold text-slate-500">
          {idx + 1}/{REFLEX_CARDS.length} · Rekord: {gameRecords.reflexBest}
        </span>
        <span className="px-3 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 font-black text-sm">
          {score}
        </span>
      </div>

      {!finished ? (
        <>
          <div className="p-8 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-lg sm:text-xl font-bold text-cyan-300 min-h-[130px] flex items-center justify-center">
            {card.q}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleAnswer(true)}
              className="py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              TO&apos;G&apos;RI
            </button>
            <button
              onClick={() => handleAnswer(false)}
              className="py-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              <XCircle className="w-5 h-5" />
              NOTO&apos;G&apos;RI
            </button>
          </div>
        </>
      ) : (
        <div className="py-6 space-y-4">
          <Zap className="w-14 h-14 text-amber-500 mx-auto" />
          <h3 className="text-2xl font-black">
            Natija: {score} / {REFLEX_CARDS.length} (+{score * 5} XP)
          </h3>
          <button
            onClick={restart}
            className="px-6 py-3 rounded-2xl bg-blue-600 text-white font-bold text-sm cursor-pointer"
          >
            Qayta o&apos;ynash
          </button>
        </div>
      )}
    </div>
  );
}
