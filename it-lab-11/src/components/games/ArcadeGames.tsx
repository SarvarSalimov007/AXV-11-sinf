'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  RotateCcw, Trophy, ArrowUp, ArrowDown, ArrowLeft, ArrowRight,
  Network, CheckCircle2
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { playSound } from '@/lib/sound';
import { cn } from '@/lib/utils';

// ═══════════════════════════════════════════════════════════════════
// 1. IT 2048 (BITLAR BIRLASHUVI)
// ═══════════════════════════════════════════════════════════════════
type Grid4 = number[][];

function createEmptyGrid(): Grid4 {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function addRandomTile(grid: Grid4): Grid4 {
  const empty: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return grid;
  const [rr, cc] = empty[Math.floor(Math.random() * empty.length)];
  const copy = grid.map((row) => [...row]);
  copy[rr][cc] = Math.random() < 0.85 ? 2 : 4;
  return copy;
}

function slideRowLeft(row: number[]): { next: number[]; gained: number } {
  const nonZero = row.filter((v) => v !== 0);
  const res: number[] = [];
  let gained = 0;
  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      res.push(merged);
      gained += merged;
      i++;
    } else {
      res.push(nonZero[i]);
    }
  }
  while (res.length < 4) res.push(0);
  return { next: res, gained };
}

function rotateGridCW(g: Grid4): Grid4 {
  const res = createEmptyGrid();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      res[c][3 - r] = g[r][c];
    }
  }
  return res;
}

function canMove(g: Grid4): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (g[r][c] === 0) return true;
      if (c < 3 && g[r][c] === g[r][c + 1]) return true;
      if (r < 3 && g[r][c] === g[r + 1][c]) return true;
    }
  }
  return false;
}

const TILE_COLORS: Record<number, string> = {
  0: 'bg-slate-800/60 text-transparent',
  2: 'bg-slate-200 text-slate-900',
  4: 'bg-amber-100 text-slate-900',
  8: 'bg-orange-400 text-white',
  16: 'bg-orange-500 text-white',
  32: 'bg-rose-500 text-white',
  64: 'bg-rose-600 text-white',
  128: 'bg-yellow-400 text-slate-950',
  256: 'bg-yellow-500 text-slate-950',
  512: 'bg-emerald-500 text-white',
  1024: 'bg-cyan-500 text-slate-950',
  2048: 'bg-purple-600 text-white ring-2 ring-amber-300',
};

export function Game2048() {
  const { addScore, addBadge, updateGameRecord, gameRecords, soundEnabled } = useAppStore();
  const [grid, setGrid] = useState<Grid4>(() => addRandomTile(addRandomTile(createEmptyGrid())));
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);

  const reset = () => {
    setGrid(addRandomTile(addRandomTile(createEmptyGrid())));
    setScore(0);
    setOver(false);
  };

  const move = useCallback(
    (direction: 'left' | 'right' | 'up' | 'down') => {
      if (over) return;
      let work = grid.map((r) => [...r]);
      const rotations =
        direction === 'left' ? 0 : direction === 'down' ? 1 : direction === 'right' ? 2 : 3;

      for (let i = 0; i < rotations; i++) work = rotateGridCW(work);

      let totalGained = 0;
      const slid = work.map((row) => {
        const { next, gained } = slideRowLeft(row);
        totalGained += gained;
        return next;
      });

      for (let i = 0; i < (4 - rotations) % 4; i++) {
        // rotate back
        work = rotateGridCW(slid);
        for (let r = 0; r < 4; r++) slid[r] = work[r];
      }

      const finalGrid =
        rotations === 0
          ? slid
          : (() => {
              let g = slid;
              for (let i = 0; i < (4 - rotations) % 4; i++) {
                // undo extra loop above by computing cleanly
              }
              return g;
            })();

      // Clean rotation restore
      let restored = slid;
      if (rotations !== 0) {
        // Recompute cleanly from slid without the mutated loop above
        let temp = grid.map((r) => [...r]);
        for (let i = 0; i < rotations; i++) temp = rotateGridCW(temp);
        totalGained = 0;
        temp = temp.map((row) => {
          const { next, gained } = slideRowLeft(row);
          totalGained += gained;
          return next;
        });
        for (let i = 0; i < (4 - rotations) % 4; i++) temp = rotateGridCW(temp);
        restored = temp;
      } else {
        restored = finalGrid;
      }

      const changed = JSON.stringify(restored) !== JSON.stringify(grid);
      if (!changed) return;

      const withTile = addRandomTile(restored);
      setGrid(withTile);
      const nextScore = score + totalGained;
      setScore(nextScore);

      if (totalGained > 0) {
        playSound('success', soundEnabled);
        updateGameRecord('best2048', nextScore);
      } else {
        playSound('click', soundEnabled);
      }

      if (!canMove(withTile)) {
        setOver(true);
        playSound('error', soundEnabled);
        const xp = Math.min(50, Math.floor(nextScore / 25));
        if (xp > 0) addScore(xp);
        if (nextScore >= 500) addBadge("O'yin chempioni");
      }
    },
    [grid, over, score, soundEnabled, updateGameRecord, addScore, addBadge]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move('left');
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move('right');
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') move('up');
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') move('down');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-lg space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            🧱 IT 2048 (Bitlar)
          </h2>
          <p className="text-xs text-slate-500">Rekord: {gameRecords.best2048 || 0} ball</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-black text-sm">
            {score}
          </span>
          <button
            onClick={reset}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            title="Qayta boshlash"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4x4 Board */}
      <div className="bg-slate-950 p-3 rounded-2xl border-2 border-slate-800 grid grid-cols-4 gap-2 relative">
        {grid.flat().map((val, idx) => (
          <div
            key={idx}
            className={cn(
              'aspect-square rounded-xl flex items-center justify-center font-mono font-black text-lg sm:text-xl select-none transition-all',
              TILE_COLORS[val] || 'bg-purple-700 text-white'
            )}
          >
            {val > 0 ? val : ''}
          </div>
        ))}

        {over && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center text-center p-4 space-y-3">
            <Trophy className="w-10 h-10 text-amber-400" />
            <p className="text-lg font-black text-white">
              O&apos;yin tugadi! Ball: {score}
            </p>
            <button
              onClick={reset}
              className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs cursor-pointer"
            >
              Qayta o&apos;ynash
            </button>
          </div>
        )}
      </div>

      {/* Mobile / Click Controls */}
      <div className="flex flex-col items-center gap-1.5">
        <button
          onClick={() => move('up')}
          className="w-12 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center active:bg-blue-600 active:text-white cursor-pointer"
          aria-label="Yuqoriga"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => move('left')}
            className="w-12 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center active:bg-blue-600 active:text-white cursor-pointer"
            aria-label="Chapga"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => move('down')}
            className="w-12 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center active:bg-blue-600 active:text-white cursor-pointer"
            aria-label="Pastga"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            onClick={() => move('right')}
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
// 2. TARMOQ PORTLARI DETEKTIVI (PORT MATCH)
// ═══════════════════════════════════════════════════════════════════
const PORT_QUESTIONS = [
  { port: '22', service: 'SSH (Xavfsiz Masofaviy Ulanish)', options: ['HTTP', 'SSH (Xavfsiz Masofaviy Ulanish)', 'PostgreSQL', 'FTP'] },
  { port: '443', service: 'HTTPS (SSL/TLS Shifrlangan Web)', options: ['DNS', 'MySQL', 'HTTPS (SSL/TLS Shifrlangan Web)', 'SMTP'] },
  { port: '80', service: 'HTTP (Ochiq Web Trafik)', options: ['HTTP (Ochiq Web Trafik)', 'SSH', 'Docker', 'Redis'] },
  { port: '5432', service: 'PostgreSQL Ma\'lumotlar Bazasi', options: ['MongoDB', 'PostgreSQL Ma\'lumotlar Bazasi', 'HTTP', 'FTP'] },
  { port: '3306', service: 'MySQL Ma\'lumotlar Bazasi', options: ['MySQL Ma\'lumotlar Bazasi', 'SSH', 'HTTPS', 'DNS'] },
  { port: '53', service: 'DNS (Domen Nomlari Tizimi)', options: ['FTP', 'PostgreSQL', 'DNS (Domen Nomlari Tizimi)', 'SSH'] },
  { port: '21', service: 'FTP (Fayl Almashish Protokoli)', options: ['HTTPS', 'Node.js', 'FTP (Fayl Almashish Protokoli)', 'SMTP'] },
  { port: '3000', service: 'Next.js / Node.js Dev Server', options: ['Next.js / Node.js Dev Server', 'DNS', 'MySQL', 'SSH'] },
];

export function PortDetectiveGame() {
  const { addScore, addBadge, updateGameRecord, gameRecords, soundEnabled } = useAppStore();
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const q = PORT_QUESTIONS[idx];

  const handlePick = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    const isRight = opt === q.service;
    const nextScore = isRight ? score + 1 : score;
    if (isRight) {
      setScore(nextScore);
      playSound('success', soundEnabled);
    } else {
      playSound('error', soundEnabled);
    }

    setTimeout(() => {
      if (idx < PORT_QUESTIONS.length - 1) {
        setIdx((i) => i + 1);
        setPicked(null);
      } else {
        setDone(true);
        if (nextScore > 0) {
          addScore(nextScore * 5);
          updateGameRecord('portBest', nextScore);
          if (nextScore >= 6) {
            playSound('win', soundEnabled);
            addBadge("O'yin chempioni");
          }
        }
      }
    }, 650);
  };

  const restart = () => {
    setIdx(0);
    setScore(0);
    setPicked(null);
    setDone(false);
  };

  return (
    <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-6">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
          <Network className="w-4 h-4" />
          Port {idx + 1} / {PORT_QUESTIONS.length} · Rekord: {gameRecords.portBest || 0}/8
        </span>
        <span className="text-emerald-600 dark:text-emerald-400">Ball: {score}</span>
      </div>

      {!done ? (
        <>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Ushbu Tarmoq Porti qaysi xizmatga tegishli?
            </p>
            <div className="inline-block px-8 py-4 rounded-2xl bg-slate-950 font-mono text-4xl font-black text-cyan-400 border border-slate-800">
              :{q.port}
            </div>
          </div>

          <div className="space-y-2.5 text-left">
            {q.options.map((opt) => {
              const isRight = opt === q.service;
              const isSelected = picked === opt;
              return (
                <button
                  key={opt}
                  disabled={picked !== null}
                  onClick={() => handlePick(opt)}
                  className={cn(
                    'w-full p-4 rounded-2xl border-2 text-sm font-bold transition-all cursor-pointer flex items-center justify-between',
                    picked === null
                      ? 'border-slate-200 dark:border-slate-800 hover:border-cyan-500'
                      : isRight
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                      : isSelected
                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                      : 'border-slate-200 dark:border-slate-800 opacity-50'
                  )}
                >
                  <span>{opt}</span>
                  {picked && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="py-6 space-y-4">
          <Trophy className="w-14 h-14 text-amber-500 mx-auto" />
          <h3 className="text-2xl font-black">
            Natija: {score} / 8 port topildi! (+{score * 5} XP)
          </h3>
          <button
            onClick={restart}
            className="px-6 py-3 rounded-2xl bg-cyan-600 text-white font-bold text-sm cursor-pointer"
          >
            Qayta o&apos;ynash
          </button>
        </div>
      )}
    </div>
  );
}
