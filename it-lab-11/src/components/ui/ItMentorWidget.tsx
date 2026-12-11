'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Bot, X, Send, Sparkles, ArrowRight } from 'lucide-react';
import { modules } from '@/data/courses';
import { cn } from '@/lib/utils';

interface MentorMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  link?: { label: string; href: string };
}

const QUICK_PROMPTS = [
  'Docker nima?',
  'SQL JOIN qanday ishlaydi?',
  'Git branch qanday ochiladi?',
  'Kiberxavfsizlik va SHA-256?',
];

function findMentorReply(rawQuery: string): { text: string; link?: { label: string; href: string } } {
  const q = rawQuery.toLowerCase().trim();

  if (q.includes('docker')) {
    return {
      text: "Docker — bu dasturni barcha kutubxonalari bilan bitta yengil 'konteyner'ga joylab, istalgan kompyuter va serverda bir xil ishga tushirish texnologiyasi. Asosiy buyruq: `docker compose up -d`.",
      link: { label: 'Docker darsini ochish', href: '/darslar/module-2/m2-l4' },
    };
  }
  if (q.includes('sql') || q.includes('join') || q.includes('baza')) {
    return {
      text: "SQL — relyatsion ma'lumotlar bazasini boshqarish tili. `SELECT * FROM oquvchilar WHERE ball >= 90;` orqali saralash, `INNER JOIN` orqali esa 2 ta bog'langan jadvalni birlashtirish mumkin.",
      link: { label: 'SQL Konsolida sinash', href: '/terminal' },
    };
  }
  if (q.includes('git') || q.includes('branch') || q.includes('github')) {
    return {
      text: "Git da yangi tarmoq ochish uchun `git checkout -b feature/nomi` buyrug'i ishlatiladi. O'zgarishlarni saqlash: `git add .` -> `git commit -m 'izoh'` -> `git push`.",
      link: { label: 'Git & Branching darsi', href: '/darslar/module-1/m1-l3' },
    };
  }
  if (q.includes('xavfsiz') || q.includes('kiber') || q.includes('sha') || q.includes('xesh') || q.includes('parol')) {
    return {
      text: "Parollar bazada hech qachon ochiq saqlanmaydi! Ularga tuz (salt) qo'shib SHA-256 yoki bcrypt bilan bir tomonlama xeshlanadi. SQL Injection dan himoya uchun Prepared Statements ishlatiladi.",
      link: { label: 'Kiberxavfsizlik darsi', href: '/darslar/module-3/m3-l9' },
    };
  }
  if (q.includes('ai') || q.includes('prompt') || q.includes('llm')) {
    return {
      text: "AIdan eng zo'r javob olish uchun 4 ta oltin qoidaga amal qiling: 1) Rol bering, 2) Kontekstni ayting, 3) Cheklov qo'ying, 4) Natija formatini belgilang.",
      link: { label: 'Prompt Ustasi o\'yini', href: '/oyinlar' },
    };
  }
  if (q.includes('kasb') || q.includes('yo\'nalish') || q.includes('qaysi')) {
    return {
      text: "O'zingizga mos IT kasbini (Frontend, Backend, DevOps, Security yoki AI) aniqlash uchun maxsus 6 savolli Karyera Testimizni topshirib ko'ring!",
      link: { label: 'IT Karyera Testi', href: '/karyera' },
    };
  }

  // Fallback: search across all 39 lessons
  for (const mod of modules) {
    for (const lesson of mod.lessons) {
      if (
        lesson.title.toLowerCase().includes(q) ||
        lesson.description.toLowerCase().includes(q)
      ) {
        return {
          text: `"${lesson.title}" mavzusi bo'yicha darsimizda batafsil nazariya, hayotiy misol va kod namunasi bor:`,
          link: { label: `${lesson.order}-darsni ochish`, href: `/darslar/${mod.id}/${lesson.id}` },
        };
      }
    }
  }

  return {
    text: "Ajoyib savol! Siz `Ctrl + K` tugmasini bosib barcha 39 ta dars va buyruqlarni qidirishingiz yoki Bilim Sinovi va Kod Mashqlarida amaliyot qilishingiz mumkin.",
    link: { label: 'Darslar katalogi', href: '/darslar' },
  };
}

export function ItMentorWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<MentorMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: "Salom! Men IT LAB 11 Mentoringizman 🤖. Docker, SQL, Git, Kiberxavfsizlik yoki darslar haqida istalgan savolingizni yozing!",
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const handleSend = (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text) return;
    if (raw === undefined) setInput('');

    const userMsg: MentorMessage = { id: 'u-' + Date.now(), sender: 'user', text };
    const reply = findMentorReply(text);
    const botMsg: MentorMessage = {
      id: 'b-' + (Date.now() + 1),
      sender: 'bot',
      text: reply.text,
      link: reply.link,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
  };

  return (
    <div className="print:hidden fixed bottom-5 right-5 z-40">
      {open && (
        <div className="mb-3 w-[330px] sm:w-[370px] rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-black leading-none">IT Mentor</h4>
                <span className="text-[10px] text-blue-100">24/7 Aqlli Yordamchi</span>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
              aria-label="Yopish"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={listRef} className="p-3.5 space-y-3 max-h-72 overflow-y-auto bg-slate-50 dark:bg-slate-950/60">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed',
                  m.sender === 'user'
                    ? 'ml-auto bg-blue-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                )}
              >
                <p>{m.text}</p>
                {m.link && (
                  <Link
                    href={m.link.href}
                    onClick={() => setOpen(false)}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {m.link.label}
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
            ))}
          </div>

          {/* Quick Chips */}
          <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                onClick={() => handleSend(qp)}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-[11px] font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 bg-white dark:bg-slate-900"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Savol yozing..."
              className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
              aria-label="Yuborish"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="ml-auto flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-bold text-xs shadow-xl shadow-blue-600/30 hover:scale-105 transition-transform cursor-pointer"
        aria-label="IT Mentor"
      >
        <Sparkles className="w-4 h-4 text-amber-300" />
        <span className="hidden sm:inline">IT Mentor</span>
      </button>
    </div>
  );
}
