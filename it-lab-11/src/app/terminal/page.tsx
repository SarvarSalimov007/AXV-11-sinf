'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Terminal as TerminalIcon, Database, CheckCircle2,
  Trash2, Sparkles, Play, ShieldCheck
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { playSound } from '@/lib/sound';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AuthModal } from '@/components/ui/AuthModal';
import { cn } from '@/lib/utils';

type TerminalMode = 'linux' | 'sql';

interface StudentRow {
  id: number;
  ism: string;
  sinf: string;
  ball: number;
}

interface TermLine {
  id: string;
  kind: 'cmd' | 'out' | 'err' | 'ok';
  text?: string;
  table?: StudentRow[];
}

const INITIAL_STUDENTS: StudentRow[] = [
  { id: 1, ism: 'Sarvar Salimov', sinf: '11-A', ball: 98 },
  { id: 2, ism: 'Madina Karimova', sinf: '11-A', ball: 92 },
  { id: 3, ism: 'Jasur Aliyev', sinf: '11-B', ball: 84 },
  { id: 4, ism: 'Dilnoza Rahimova', sinf: '11-A', ball: 95 },
  { id: 5, ism: 'Azizbek Tursunov', sinf: '11-C', ball: 78 },
];

const LINUX_MISSIONS = [
  { id: 'lm1', label: '1. Joriy papkadagi fayllarni ko\'ring (`ls`)', check: (cmd: string) => cmd.trim() === 'ls' },
  { id: 'lm2', label: '2. Yangi papka yarating (`mkdir loyiha`)', check: (cmd: string) => cmd.trim().startsWith('mkdir ') },
  { id: 'lm3', label: '3. Git holatini tekshiring (`git status`)', check: (cmd: string) => cmd.trim() === 'git status' },
  { id: 'lm4', label: '4. Docker konteynerlarini ko\'ring (`docker ps`)', check: (cmd: string) => cmd.trim() === 'docker ps' },
];

const SQL_MISSIONS = [
  { id: 'sm1', label: '1. Jadvallar ro\'yxatini ko\'ring (`SHOW TABLES;`)', check: (cmd: string) => cmd.toLowerCase().includes('show tables') },
  { id: 'sm2', label: '2. Barcha o\'quvchilarni chiqaring (`SELECT * FROM oquvchilar;`)', check: (cmd: string) => /select\s+\*\s+from\s+oquvchilar/i.test(cmd) && !cmd.toLowerCase().includes('where') },
  { id: 'sm3', label: '3. 90+ ball olganlarni saralang (`SELECT * FROM oquvchilar WHERE ball >= 90;`)', check: (cmd: string) => /select.*from\s+oquvchilar.*where\s+ball\s*>=\s*90/i.test(cmd) },
];

export default function TerminalSimulatorPage() {
  const { addScore, soundEnabled } = useAppStore();
  const [mode, setMode] = useState<TerminalMode>('linux');
  const [input, setInput] = useState('');
  const [completedMissions, setCompletedMissions] = useState<string[]>([]);

  // Linux virtual state
  const [cwd, setCwd] = useState('/home/oquvchi');
  const [files, setFiles] = useState<string[]>(['README.md', 'app.js', 'Dockerfile', 'package.json']);

  // SQL virtual state
  const [students, setStudents] = useState<StudentRow[]>(INITIAL_STUDENTS);

  const [lines, setLines] = useState<TermLine[]>([
    {
      id: 'init',
      kind: 'ok',
      text: "IT LAB 11 Interaktiv Terminal Simulyatori v1.0. Buyruqlar ro'yxati uchun `help` deb yozing.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const pushLine = (line: Omit<TermLine, 'id'>) => {
    setLines((prev) => [...prev, { ...line, id: Math.random().toString(36).slice(2) }]);
  };

  const completeMission = (id: string) => {
    if (!completedMissions.includes(id)) {
      setCompletedMissions((prev) => [...prev, id]);
      addScore(15);
      playSound('win', soundEnabled);
      pushLine({ kind: 'ok', text: '🎉 Missiya bajarildi! +15 XP qo\'shildi!' });
    }
  };

  const runCommand = (rawCmd?: string) => {
    const cmd = (rawCmd ?? input).trim();
    if (!cmd) return;
    if (rawCmd === undefined) setInput('');

    pushLine({ kind: 'cmd', text: `${mode === 'linux' ? `${cwd}$` : 'sql>'} ${cmd}` });

    if (cmd.toLowerCase() === 'clear') {
      setLines([]);
      return;
    }

    if (mode === 'linux') {
      const parts = cmd.split(/\s+/);
      const base = parts[0];

      if (base === 'help') {
        pushLine({
          kind: 'out',
          text: 'Mavjud buyruqlar: ls, pwd, mkdir <nom>, touch <fayl>, cat <fayl>, whoami, uname -a, git status, docker ps, clear',
        });
      } else if (base === 'pwd') {
        pushLine({ kind: 'out', text: cwd });
      } else if (base === 'ls') {
        pushLine({ kind: 'out', text: files.join('   ') });
      } else if (base === 'whoami') {
        pushLine({ kind: 'out', text: '11-sinf-oquvchi' });
      } else if (cmd === 'uname -a') {
        pushLine({ kind: 'out', text: 'Linux it-lab-11 6.8.0-cloud #1 SMP x86_64 GNU/Linux' });
      } else if (base === 'mkdir') {
        const name = parts[1];
        if (!name) {
          pushLine({ kind: 'err', text: 'mkdir: papka nomini kiriting (masalan: mkdir loyiha)' });
          playSound('error', soundEnabled);
        } else {
          setFiles((f) => (f.includes(name + '/') ? f : [...f, name + '/']));
          pushLine({ kind: 'ok', text: `Papka yaratildi: ${name}/` });
        }
      } else if (base === 'touch') {
        const name = parts[1];
        if (!name) {
          pushLine({ kind: 'err', text: 'touch: fayl nomini kiriting' });
        } else {
          setFiles((f) => (f.includes(name) ? f : [...f, name]));
          pushLine({ kind: 'ok', text: `Fayl yaratildi: ${name}` });
        }
      } else if (base === 'cat') {
        const name = parts[1];
        if (name === 'README.md') {
          pushLine({ kind: 'out', text: '# IT LAB 11 Loyihasi\n11-sinf dasturlash va DevOps amaliyoti.' });
        } else if (name === 'Dockerfile') {
          pushLine({ kind: 'out', text: 'FROM node:20-alpine\nWORKDIR /app\nCOPY . .\nCMD ["npm", "start"]' });
        } else {
          pushLine({ kind: 'err', text: `cat: ${name || ''}: Bunday fayl topilmadi` });
        }
      } else if (cmd === 'git status') {
        pushLine({
          kind: 'out',
          text: 'On branch main\nYour branch is up to date with \'origin/main\'.\nnothing to commit, working tree clean',
        });
      } else if (cmd === 'docker ps') {
        pushLine({
          kind: 'out',
          text: 'CONTAINER ID   IMAGE          STATUS         PORTS\na1b2c3d4e5f6   it-lab-web     Up 2 hours     0.0.0.0:3000->3000/tcp\nf9e8d7c6b5a4   postgres:16    Up 2 hours     5432/tcp',
        });
      } else if (base === 'cd') {
        const target = parts[1];
        if (!target || target === '~') setCwd('/home/oquvchi');
        else if (target === '..') setCwd('/home');
        else setCwd(`/home/oquvchi/${target.replace('/', '')}`);
      } else {
        pushLine({ kind: 'err', text: `Buyruq topilmadi: ${base}. Yordam uchun \`help\` yozing.` });
        playSound('error', soundEnabled);
      }

      LINUX_MISSIONS.forEach((m) => {
        if (m.check(cmd)) completeMission(m.id);
      });
    } else {
      // SQL MODE
      const lower = cmd.toLowerCase().replace(/;$/, '').trim();
      if (lower === 'help') {
        pushLine({
          kind: 'out',
          text: "SQL Buyruqlari:\n- SHOW TABLES;\n- SELECT * FROM oquvchilar;\n- SELECT * FROM oquvchilar WHERE ball >= 90;\n- SELECT * FROM oquvchilar ORDER BY ball DESC;\n- clear",
        });
      } else if (lower === 'show tables') {
        pushLine({ kind: 'out', text: 'Jadvallar:\n1. oquvchilar (id, ism, sinf, ball)' });
      } else if (lower.startsWith('select') && lower.includes('from oquvchilar')) {
        let rows = [...students];
        const whereMatch = lower.match(/where\s+ball\s*>=\s*(\d+)/);
        if (whereMatch) {
          const minBall = parseInt(whereMatch[1], 10);
          rows = rows.filter((r) => r.ball >= minBall);
        }
        if (lower.includes('order by ball desc')) {
          rows.sort((a, b) => b.ball - a.ball);
        } else if (lower.includes('order by ball asc')) {
          rows.sort((a, b) => a.ball - b.ball);
        }
        pushLine({ kind: 'out', text: `${rows.length} ta qator topildi:`, table: rows });
      } else if (lower.startsWith('insert into oquvchilar')) {
        const nextId = students.length + 1;
        setStudents((prev) => [
          ...prev,
          { id: nextId, ism: `Yangi O'quvchi #${nextId}`, sinf: '11-A', ball: 90 },
        ]);
        pushLine({ kind: 'ok', text: `INSERT 0 1 — Yangi qator (id=${nextId}) muvaffaqiyatli qo'shildi.` });
      } else {
        pushLine({
          kind: 'err',
          text: 'SQL sintaksis xatosi. Namuna: `SELECT * FROM oquvchilar WHERE ball >= 90;`',
        });
        playSound('error', soundEnabled);
      }

      SQL_MISSIONS.forEach((m) => {
        if (m.check(cmd)) completeMission(m.id);
      });
    }
  };

  const quickChips =
    mode === 'linux'
      ? ['ls', 'mkdir loyiha', 'git status', 'docker ps', 'cat Dockerfile']
      : [
          'SHOW TABLES;',
          'SELECT * FROM oquvchilar;',
          'SELECT * FROM oquvchilar WHERE ball >= 90;',
          'SELECT * FROM oquvchilar ORDER BY ball DESC;',
        ];

  const missions = mode === 'linux' ? LINUX_MISSIONS : SQL_MISSIONS;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Navbar />
      <AuthModal />

      {/* Header */}
      <section className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white py-10 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold mb-2">
              <TerminalIcon className="w-4 h-4" />
              Amaliy Sandbox &amp; Missiyalar (+15 XP)
            </div>
            <h1 className="text-2xl sm:text-4xl font-black">
              Linux &amp; SQL Terminal Simulyatori
            </h1>
          </div>

          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white/10 border border-white/15 self-start">
            <button
              onClick={() => setMode('linux')}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all',
                mode === 'linux' ? 'bg-emerald-500 text-slate-950' : 'text-white/80 hover:text-white'
              )}
            >
              <TerminalIcon className="w-4 h-4" />
              Linux / Git / Docker
            </button>
            <button
              onClick={() => setMode('sql')}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all',
                mode === 'sql' ? 'bg-cyan-400 text-slate-950' : 'text-white/80 hover:text-white'
              )}
            >
              <Database className="w-4 h-4" />
              SQL Konsoli
            </button>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Missions Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Amaliy Missiyalar
            </h2>

            <div className="space-y-2">
              {missions.map((m) => {
                const done = completedMissions.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className={cn(
                      'p-3 rounded-2xl border text-xs font-medium flex items-start gap-2.5',
                      done
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                        : 'bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800'
                    )}
                  >
                    <CheckCircle2
                      className={cn(
                        'w-4 h-4 shrink-0 mt-0.5',
                        done ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-700'
                      )}
                    />
                    <span>{m.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-[11px] font-bold text-slate-400 uppercase mb-2">
                Tezkor buyruqlar (bosing):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {quickChips.map((chip) => (
                  <button
                    key={chip}
                    onClick={() => runCommand(chip)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white font-mono text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Terminal Window */}
        <section className="lg:col-span-8 bg-slate-950 rounded-3xl border border-slate-800 shadow-2xl flex flex-col overflow-hidden min-h-[460px]">
          <div className="px-5 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500" />
              <span className="w-3 h-3 rounded-full bg-amber-400" />
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="ml-2 text-xs font-mono text-slate-400">
                {mode === 'linux' ? 'bash — oquvchi@it-lab-11' : 'psql — it_lab_db'}
              </span>
            </div>

            <button
              onClick={() => setLines([])}
              className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Tozalash
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 p-5 font-mono text-xs sm:text-sm space-y-2.5 overflow-y-auto max-h-[420px]">
            {lines.map((line) => (
              <div key={line.id}>
                {line.text && (
                  <pre
                    className={cn(
                      'whitespace-pre-wrap break-words',
                      line.kind === 'cmd'
                        ? 'text-cyan-300 font-bold'
                        : line.kind === 'err'
                        ? 'text-rose-400'
                        : line.kind === 'ok'
                        ? 'text-emerald-400'
                        : 'text-slate-300'
                    )}
                  >
                    {line.text}
                  </pre>
                )}

                {line.table && (
                  <div className="mt-2 overflow-x-auto rounded-xl border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900 text-cyan-300">
                        <tr>
                          <th className="px-3 py-2">id</th>
                          <th className="px-3 py-2">ism</th>
                          <th className="px-3 py-2">sinf</th>
                          <th className="px-3 py-2">ball</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 text-slate-200">
                        {line.table.map((row) => (
                          <tr key={row.id}>
                            <td className="px-3 py-1.5">{row.id}</td>
                            <td className="px-3 py-1.5">{row.ism}</td>
                            <td className="px-3 py-1.5">{row.sinf}</td>
                            <td className="px-3 py-1.5 font-bold text-emerald-400">{row.ball}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCommand();
            }}
            className="px-4 py-3 bg-slate-900/90 border-t border-slate-800 flex items-center gap-2"
          >
            <span className="font-mono text-xs sm:text-sm font-bold text-emerald-400 shrink-0">
              {mode === 'linux' ? `${cwd}$` : 'sql>'}
            </span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mode === 'linux' ? 'Buyruq yozing (masalan: ls)...' : 'SQL so\'rov yozing...'}
              className="flex-1 bg-transparent font-mono text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Bajarish
            </button>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}
