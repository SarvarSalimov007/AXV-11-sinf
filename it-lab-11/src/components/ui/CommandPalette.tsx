'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search, X, BookOpen, Code2, Trophy, FolderGit2,
  LayoutDashboard, Award, Terminal, Copy, Check,
  Sparkles, ArrowRight, Home, GraduationCap
} from 'lucide-react';
import { modules } from '@/data/courses';
import { cn } from '@/lib/utils';

interface CommandItem {
  id: string;
  category: 'Sahifa' | 'Dars' | 'Buyruq';
  title: string;
  subtitle: string;
  href?: string;
  copyText?: string;
  keywords: string;
}

const QUICK_PAGES: CommandItem[] = [
  { id: 'pg-home', category: 'Sahifa', title: 'Bosh sahifa', subtitle: 'Asosiy tanishuv va kurs statistikasi', href: '/', keywords: 'bosh sahifa home asosiy' },
  { id: 'pg-darslar', category: 'Sahifa', title: 'Barcha darslar katalogi', subtitle: '4 ta bosqich, 39 ta interaktiv dars', href: '/darslar', keywords: 'darslar kurslar modullar' },
  { id: 'pg-mashqlar', category: 'Sahifa', title: 'Kod Mashqlari Arenasi', subtitle: '10 ta avtomatik tekshiriladigan JavaScript masalalari', href: '/mashqlar', keywords: 'mashqlar leetcode masala kod algoritm' },
  { id: 'pg-sinov', category: 'Sahifa', title: 'Bilim Sinovi & Flashcardlar', subtitle: 'Tezkor Blitz, Yakuniy imtihon va Flashcardlar', href: '/sinov', keywords: 'sinov imtihon blitz test flashcard olimpiada' },
  { id: 'pg-oyinlar', category: 'Sahifa', title: "IT Mini-O'yinlar Markazi", subtitle: 'Code Typer, Binary Decoder, Bug Hunter, Memory Match', href: '/oyinlar', keywords: 'oyinlar mini game typer binary bug hunter memory' },
  { id: 'pg-typing', category: 'Sahifa', title: 'IT Type (Monkeytype)', subtitle: "15s/30s/60s tez yozish arenasi (O'zbekcha, IT, Kod)", href: '/typing', keywords: 'typing monkeytype tez yozish wpm klaviatura' },
  { id: 'pg-terminal', category: 'Sahifa', title: 'Linux & SQL Terminal Simulyatori', subtitle: 'Bash, Git, Docker va SQL so\'rovlari amaliyoti', href: '/terminal', keywords: 'terminal linux bash sql konsol docker git' },
  { id: 'pg-karyera', category: 'Sahifa', title: 'IT Karyera Testi', subtitle: 'Frontend, Backend, DevOps, Security yoki AI yo\'nalishini aniqlash', href: '/karyera', keywords: 'karyera kasb yonalish test roadmap' },
  { id: 'pg-lugat', category: 'Sahifa', title: "IT Lug'at & Pomodoro Taymeri", subtitle: 'Git, Docker, SQL shpargalkalar va 25/5 fokus taymeri', href: '/lugat', keywords: 'lugat cheatsheet pomodoro taymer fokus buyruq' },
  { id: 'pg-loyihalar', category: 'Sahifa', title: 'Amaliy Loyihalar', subtitle: 'Har bir modul yakunidagi real loyihalar', href: '/loyihalar', keywords: 'loyihalar portfolio github' },
  { id: 'pg-editor', category: 'Sahifa', title: 'Kod Muharriri & Terminal', subtitle: 'Brauzerda HTML/CSS/JS yozish va jonli sinash', href: '/code-editor', keywords: 'kod muharrir editor ide terminal' },
  { id: 'pg-dash', category: 'Sahifa', title: 'O\'quvchi Dashboardi', subtitle: 'Ballar, nishonlar, xatcho\'plar va natijalar', href: '/dashboard', keywords: 'dashboard profil natija ball' },
  { id: 'pg-cert', category: 'Sahifa', title: 'Rasmiy Bitiruv Sertifikati', subtitle: 'Sertifikatni chop etish va yuklab olish', href: '/sertifikat', keywords: 'sertifikat diplom' },
  { id: 'pg-teacher', category: 'Sahifa', title: 'O\'qituvchi Paneli', subtitle: 'Sinf o\'quvchilari va o\'zlashtirish nazorati', href: '/teacher', keywords: 'oqituvchi ustoz teacher panel' },
];

const QUICK_COMMANDS: CommandItem[] = [
  { id: 'cmd-git', category: 'Buyruq', title: 'git checkout -b feature/yangi', subtitle: 'Git: Yangi branch yaratish va unga o\'tish', copyText: 'git checkout -b feature/yangi', keywords: 'git branch checkout' },
  { id: 'cmd-docker', category: 'Buyruq', title: 'docker compose up -d --build', subtitle: 'Docker: Loyihani konteynerda yig\'ib ishga tushirish', copyText: 'docker compose up -d --build', keywords: 'docker compose build' },
  { id: 'cmd-sql', category: 'Buyruq', title: 'SELECT ism, ball FROM oquvchilar WHERE ball >= 90;', subtitle: 'SQL: A\'lochi o\'quvchilarni saralab olish so\'rovi', copyText: 'SELECT ism, ball FROM oquvchilar WHERE ball >= 90;', keywords: 'sql select database' },
  { id: 'cmd-linux', category: 'Buyruq', title: 'chmod 755 deploy.sh && ./deploy.sh', subtitle: 'Linux: Skriptga bajarish huquqini berish', copyText: 'chmod 755 deploy.sh && ./deploy.sh', keywords: 'linux chmod bash terminal' },
  { id: 'cmd-sha', category: 'Buyruq', title: 'crypto.createHash("sha256").update(parol + salt).digest("hex")', subtitle: 'Kiberxavfsizlik: Parolni SHA-256 + Salt bilan xeshlash', copyText: 'crypto.createHash("sha256").update(parol + salt).digest("hex")', keywords: 'crypto sha256 xesh parol kiberxavfsizlik' },
];

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo<CommandItem[]>(() => {
    const lessons: CommandItem[] = modules.flatMap((mod, mIdx) =>
      mod.lessons.map((l) => ({
        id: `ls-${l.id}`,
        category: 'Dars',
        title: `${l.order}-dars: ${l.title}`,
        subtitle: `${mIdx + 1}-Bosqich · ${l.duration}`,
        href: `/darslar/${mod.id}/${l.id}`,
        keywords: `${l.title} ${l.description} ${mod.title}`,
      }))
    );
    return [...QUICK_PAGES, ...lessons, ...QUICK_COMMANDS];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [...QUICK_PAGES.slice(0, 5), ...allItems.filter((i) => i.category === 'Dars').slice(0, 4), ...QUICK_COMMANDS.slice(0, 3)];
    }
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [query, allItems]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleSelect = (item: CommandItem) => {
    if (item.href) {
      router.push(item.href);
      onClose();
    } else if (item.copyText) {
      navigator.clipboard.writeText(item.copyText);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        handleSelect(filtered[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <Search className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Darslar, mavzular, Git/Docker/SQL buyruqlari yoki sahifalarni qidiring..."
            className="flex-1 bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto p-2.5 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              Hech qanday natija topilmadi. Boshqa so&apos;z bilan qidirib ko&apos;ring.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(item)}
                  className={cn(
                    'w-full text-left px-4 py-3 rounded-2xl flex items-center justify-between gap-3 transition-all cursor-pointer',
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800'
                      : 'border border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
                        item.category === 'Sahifa'
                          ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400'
                          : item.category === 'Dars'
                          ? 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400'
                          : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                      )}
                    >
                      {item.category === 'Sahifa' ? (
                        <Sparkles className="w-4 h-4" />
                      ) : item.category === 'Dars' ? (
                        <BookOpen className="w-4 h-4" />
                      ) : (
                        <Terminal className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                      {item.category}
                    </span>
                    {item.copyText ? (
                      copiedId === item.id ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-400" />
                      )
                    ) : (
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>↑↓ Tanlash · Enter Ochish / Nusxalash · Esc Yopish</span>
          <span className="font-mono font-bold">Ctrl + K</span>
        </div>
      </div>
    </div>
  );
}
