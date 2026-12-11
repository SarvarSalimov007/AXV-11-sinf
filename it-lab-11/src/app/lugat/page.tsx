'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  BookMarked, Search, Copy, Check, Timer, Play, Pause, RotateCcw,
  GitBranch, Terminal, Database, ShieldCheck
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { playSound } from '@/lib/sound';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AuthModal } from '@/components/ui/AuthModal';
import { cn } from '@/lib/utils';

type Category = 'all' | 'git' | 'linux' | 'sql' | 'security';

interface CheatsheetItem {
  id: string;
  cat: Exclude<Category, 'all'>;
  cmd: string;
  desc: string;
}

const CHEATSHEET: CheatsheetItem[] = [
  // Git
  { id: 'g1', cat: 'git', cmd: 'git init', desc: 'Loyihada yangi Git repozitoriysini ishga tushirish' },
  { id: 'g2', cat: 'git', cmd: 'git checkout -b feature/yangi', desc: 'Yangi tarmoq (branch) ochish va unga o\'tish' },
  { id: 'g3', cat: 'git', cmd: 'git add . && git commit -m "izoh"', desc: 'Barcha o\'zgarishlarni indeksga olib saqlash' },
  { id: 'g4', cat: 'git', cmd: 'git push origin main', desc: 'Mahalliy commitlarni GitHub serveriga yuklash' },
  { id: 'g5', cat: 'git', cmd: 'git pull origin main', desc: 'GitHub dagi yangi o\'zgarishlarni tortib olish' },
  // Linux & Docker
  { id: 'l1', cat: 'linux', cmd: 'ls -la', desc: 'Papkadagi barcha (shu jumladan yashirin) fayllarni ko\'rish' },
  { id: 'l2', cat: 'linux', cmd: 'chmod 755 deploy.sh', desc: 'Skript fayliga bajarish (execute) huquqini berish' },
  { id: 'l3', cat: 'linux', cmd: 'docker build -t my-app .', desc: 'Dockerfile asosida Docker Image yaratish' },
  { id: 'l4', cat: 'linux', cmd: 'docker compose up -d --build', desc: 'Barcha servislarni fon rejimida ishga tushirish' },
  { id: 'l5', cat: 'linux', cmd: 'docker ps', desc: 'Hozir ishlab turgan konteynerlar ro\'yxatini ko\'rish' },
  // SQL
  { id: 's1', cat: 'sql', cmd: 'SELECT ism, ball FROM oquvchilar WHERE ball >= 90;', desc: 'Shart bo\'yicha a\'lochi o\'quvchilarni saralab olish' },
  { id: 's2', cat: 'sql', cmd: 'INSERT INTO oquvchilar (ism, sinf) VALUES (\'Ali\', \'11-A\');', desc: 'Jadvalga yangi qator qo\'shish' },
  { id: 's3', cat: 'sql', cmd: 'UPDATE oquvchilar SET ball = 95 WHERE id = 1;', desc: 'Mavjud yozuvni tahrirlash' },
  { id: 's4', cat: 'sql', cmd: 'SELECT * FROM a INNER JOIN b ON a.id = b.a_id;', desc: '2 ta bog\'langan jadvalni birlashtirish' },
  // Security & AI
  { id: 'k1', cat: 'security', cmd: 'SHA-256 + Salt', desc: 'Parollarni qaytarilmas tarzda xavfsiz xeshlash usuli' },
  { id: 'k2', cat: 'security', cmd: 'Prepared Statements ($1, ?)', desc: 'SQL Injection hujumlaridan himoyalanishning eng ishonchli usuli' },
  { id: 'k3', cat: 'security', cmd: 'Zero Trust (Nol Ishonch)', desc: 'Har bir so\'rovni tizim ichida ham alohida tekshirish tamoyili' },
  { id: 'k4', cat: 'security', cmd: 'Rol + Kontekst + Cheklov + Format', desc: 'AI ga (LLM) mukammal Prompt yozishning 4 oltin qoidasi' },
];

export default function LugatPage() {
  const { soundEnabled, addScore } = useAppStore();
  const [cat, setCat] = useState<Category>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Pomodoro Timer State
  const [pomoMode, setPomoMode] = useState<'focus' | 'break'>('focus');
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);

  useEffect(() => {
    if (!pomoRunning) return;
    if (pomoSeconds <= 0) {
      setPomoRunning(false);
      playSound('win', soundEnabled);
      if (pomoMode === 'focus') {
        addScore(25);
        setPomoMode('break');
        setPomoSeconds(5 * 60);
      } else {
        setPomoMode('focus');
        setPomoSeconds(25 * 60);
      }
      return;
    }
    const t = setInterval(() => setPomoSeconds((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [pomoRunning, pomoSeconds, pomoMode, soundEnabled, addScore]);

  const switchPomo = (m: 'focus' | 'break') => {
    setPomoRunning(false);
    setPomoMode(m);
    setPomoSeconds(m === 'focus' ? 25 * 60 : 5 * 60);
  };

  const mins = String(Math.floor(pomoSeconds / 60)).padStart(2, '0');
  const secs = String(pomoSeconds % 60).padStart(2, '0');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHEATSHEET.filter((item) => {
      const catOk = cat === 'all' || item.cat === cat;
      const qOk = !q || item.cmd.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [cat, query]);

  const handleCopy = (id: string, cmd: string) => {
    navigator.clipboard.writeText(cmd);
    playSound('click', soundEnabled);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Navbar />
      <AuthModal />

      {/* Header */}
      <section className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-cyan-300 text-xs font-bold mb-3">
              <BookMarked className="w-4 h-4" />
              Tezkor Shpargalka &amp; Fokus Taymeri
            </div>
            <h1 className="text-3xl sm:text-4xl font-black">
              IT Lug&apos;at, Buyruqlar &amp; Pomodoro
            </h1>
            <p className="mt-2 text-sm text-blue-100/85 max-w-xl">
              Git, Docker, Linux, SQL va Kiberxavfsizlik bo&apos;yicha eng muhim buyruqlar hamda 25/5 Pomodoro fokus taymeri.
            </p>
          </div>

          {/* Pomodoro Widget */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-5 min-w-[280px] space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-cyan-300">
                <Timer className="w-4 h-4" />
                Pomodoro ({pomoMode === 'focus' ? 'Fokus 25m' : 'Tanaffus 5m'})
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => switchPomo('focus')}
                  className={cn(
                    'px-2 py-0.5 rounded-lg text-[10px] cursor-pointer',
                    pomoMode === 'focus' ? 'bg-blue-600 text-white' : 'bg-white/10 text-slate-300'
                  )}
                >
                  25m
                </button>
                <button
                  onClick={() => switchPomo('break')}
                  className={cn(
                    'px-2 py-0.5 rounded-lg text-[10px] cursor-pointer',
                    pomoMode === 'break' ? 'bg-emerald-600 text-white' : 'bg-white/10 text-slate-300'
                  )}
                >
                  5m
                </button>
              </div>
            </div>

            <div className="text-4xl font-mono font-black text-center tracking-wider text-white">
              {mins}:{secs}
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setPomoRunning((r) => !r)}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                {pomoRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                {pomoRunning ? 'To\'xtatish' : 'Boshlash'}
              </button>
              <button
                onClick={() => switchPomo(pomoMode)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                title="Qayta"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 space-y-6">
        {/* Search & Filter */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buyruq yoki atamani qidiring..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: 'all' as Category, label: 'Barchasi', icon: BookMarked },
              { id: 'git' as Category, label: 'Git', icon: GitBranch },
              { id: 'linux' as Category, label: 'Linux & Docker', icon: Terminal },
              { id: 'sql' as Category, label: 'SQL', icon: Database },
              { id: 'security' as Category, label: 'Xavfsizlik & AI', icon: ShieldCheck },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setCat(t.id)}
                  className={cn(
                    'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer',
                    cat === t.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cheatsheet Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <code className="px-3 py-1.5 rounded-xl bg-slate-950 text-cyan-300 font-mono text-xs sm:text-sm font-bold break-all">
                  {item.cmd}
                </code>
                <button
                  onClick={() => handleCopy(item.id, item.cmd)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-500 transition-colors shrink-0 cursor-pointer"
                  title="Nusxalash"
                >
                  {copiedId === item.id ? (
                    <Check className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
