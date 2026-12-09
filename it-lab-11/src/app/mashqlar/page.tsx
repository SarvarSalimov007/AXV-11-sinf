'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  Code2, Play, RotateCcw, CheckCircle2, XCircle,
  Lightbulb, Trophy, Sparkles, Terminal, ChevronRight,
  Zap, ShieldCheck, Layers
} from 'lucide-react';
import { CODING_CHALLENGES, CodingChallenge } from '@/data/challenges';
import { useAppStore } from '@/lib/store';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AuthModal } from '@/components/ui/AuthModal';
import { cn } from '@/lib/utils';

const Editor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="h-[340px] flex items-center justify-center bg-slate-900 text-slate-400 font-mono text-sm rounded-2xl">
      Monaco muharriri yuklanmoqda...
    </div>
  ),
});

interface TestResult {
  description: string;
  passed: boolean;
  actual: string;
  expected: string;
  error?: string;
}

export default function MashqlarPage() {
  const { solvedChallenges, markChallengeSolved, theme } = useAppStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [activeId, setActiveId] = useState<string>(CODING_CHALLENGES[0].id);
  const activeChallenge: CodingChallenge =
    CODING_CHALLENGES.find((c) => c.id === activeId) || CODING_CHALLENGES[0];

  const [codeMap, setCodeMap] = useState<Record<string, string>>({});
  const [showHint, setShowHint] = useState(false);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [justSolved, setJustSolved] = useState(false);

  const currentCode = codeMap[activeChallenge.id] ?? activeChallenge.starterCode;

  const handleSelectChallenge = (id: string) => {
    setActiveId(id);
    setShowHint(false);
    setResults(null);
    setRuntimeError(null);
    setJustSolved(false);
  };

  const handleResetCode = () => {
    setCodeMap((prev) => ({ ...prev, [activeChallenge.id]: activeChallenge.starterCode }));
    setResults(null);
    setRuntimeError(null);
    setJustSolved(false);
  };

  const handleRunTests = () => {
    setRuntimeError(null);
    setJustSolved(false);

    try {
      const fnFactory = new Function(
        `${currentCode}\n; return typeof ${activeChallenge.functionName} === 'function' ? ${activeChallenge.functionName} : null;`
      );
      const userFn = fnFactory();

      if (!userFn) {
        setRuntimeError(
          `Xatolik: \`${activeChallenge.functionName}\` nomli funksiya topilmadi. Funksiya nomini o'zgartirmang!`
        );
        setResults(null);
        return;
      }

      const testOutputs: TestResult[] = activeChallenge.tests.map((t) => {
        try {
          // Deep clone args so user mutations don't affect display
          const clonedArgs = JSON.parse(JSON.stringify(t.args));
          const actualVal = userFn(...clonedArgs);
          const passed = JSON.stringify(actualVal) === JSON.stringify(t.expected);
          return {
            description: t.description,
            passed,
            actual: JSON.stringify(actualVal),
            expected: JSON.stringify(t.expected),
          };
        } catch (err: unknown) {
          return {
            description: t.description,
            passed: false,
            actual: 'Xatolik',
            expected: JSON.stringify(t.expected),
            error: err instanceof Error ? err.message : String(err),
          };
        }
      });

      setResults(testOutputs);

      const allPassed = testOutputs.every((r) => r.passed);
      if (allPassed) {
        const wasAlreadySolved = solvedChallenges.includes(activeChallenge.id);
        markChallengeSolved(activeChallenge.id, activeChallenge.xp);
        if (!wasAlreadySolved) {
          setJustSolved(true);
        }
      }
    } catch (syntaxErr: unknown) {
      setRuntimeError(
        `Sintaksis xatosi: ${syntaxErr instanceof Error ? syntaxErr.message : String(syntaxErr)}`
      );
      setResults(null);
    }
  };

  const solvedCount = mounted ? solvedChallenges.length : 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      <Navbar />
      <AuthModal />

      {/* Header Banner */}
      <section className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white py-10 sm:py-14 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-cyan-300 text-xs font-bold mb-3">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Avtomatik Tekshiriladigan Amaliy Masalalar
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              IT LAB 11 — Kod Mashqlari Arenasi
            </h1>
            <p className="mt-2 text-sm text-blue-100/85 max-w-2xl">
              Algoritm, massivlar va kiberxavfsizlikka oid real JavaScript masalalarini yeching.
              Barcha testlardan o&apos;tsangiz, avtomatik XP va &quot;Algoritm ustasi&quot; nishoniga ega bo&apos;lasiz!
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shrink-0 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-300">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-blue-200 font-semibold">Yechilgan masalalar</div>
              <div className="text-2xl font-black text-white">
                {solvedCount} / {CODING_CHALLENGES.length}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split Workspace */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar: Challenge List */}
        <aside className="lg:col-span-4 space-y-3">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-2 pb-1">
              Masalalar ro&apos;yxati ({CODING_CHALLENGES.length})
            </h2>
            <div className="space-y-1.5 max-h-[620px] overflow-y-auto pr-1">
              {CODING_CHALLENGES.map((ch, idx) => {
                const isSelected = ch.id === activeChallenge.id;
                const isSolved = mounted && solvedChallenges.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    onClick={() => handleSelectChallenge(ch.id)}
                    className={cn(
                      'w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer',
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 shadow-sm'
                        : 'bg-slate-50/70 dark:bg-slate-950/40 border-slate-200/70 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700'
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black text-slate-400">#{idx + 1}</span>
                        <span
                          className={cn(
                            'text-[10px] font-bold px-2 py-0.5 rounded-full uppercase',
                            ch.difficulty === 'oson'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                              : ch.difficulty === 'orta'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
                          )}
                        >
                          {ch.difficulty === 'orta' ? "o'rta" : ch.difficulty}
                        </span>
                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                          +{ch.xp} XP
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {ch.title}
                      </p>
                    </div>

                    {isSolved ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Workspace: Problem + Editor + Tests */}
        <section className="lg:col-span-8 space-y-5">
          {/* Problem Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                  {activeChallenge.category}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                  +{activeChallenge.xp} XP
                </span>
              </div>

              {mounted && solvedChallenges.includes(activeChallenge.id) && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Yechilgan
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {activeChallenge.title}
            </h2>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeChallenge.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">Kiruvchi namuna:</span>
                <span className="text-slate-900 dark:text-cyan-300 font-bold">
                  {activeChallenge.exampleInput}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">Kutilayotgan natija:</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  {activeChallenge.exampleOutput}
                </span>
              </div>
            </div>

            <div>
              <button
                onClick={() => setShowHint((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
              >
                <Lightbulb className="w-4 h-4" />
                {showHint ? 'Maslahatni yashirish' : 'Yordamchi maslahatni ko\'rish'}
              </button>
              {showHint && (
                <div className="mt-2 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200">
                  💡 {activeChallenge.hint}
                </div>
              )}
            </div>
          </div>

          {/* Monaco Code Editor */}
          <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-lg">
            <div className="flex items-center justify-between px-5 py-3 bg-slate-950 border-b border-slate-800">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                <Code2 className="w-4 h-4 text-blue-400" />
                <span>solution.js</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleResetCode}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Qayta tiklash
                </button>
                <button
                  onClick={handleRunTests}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Testdan o&apos;tkazish
                </button>
              </div>
            </div>

            <div className="h-[300px]">
              <Editor
                height="100%"
                defaultLanguage="javascript"
                theme={theme === 'dark' ? 'vs-dark' : 'vs-dark'}
                value={currentCode}
                onChange={(val) =>
                  setCodeMap((prev) => ({ ...prev, [activeChallenge.id]: val || '' }))
                }
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 14, bottom: 14 },
                }}
              />
            </div>
          </div>

          {/* Test Results Panel */}
          {(runtimeError || results) && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-blue-500" />
                  Avtomatik Test Natijalari
                </h3>
                {justSolved && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-black animate-bounce">
                    <Sparkles className="w-3.5 h-3.5" />
                    Tabriklaymiz! +{activeChallenge.xp} XP qo&apos;shildi!
                  </span>
                )}
              </div>

              {runtimeError && (
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-mono text-rose-700 dark:text-rose-300">
                  {runtimeError}
                </div>
              )}

              {results && (
                <div className="space-y-2.5">
                  {results.map((r, i) => (
                    <div
                      key={i}
                      className={cn(
                        'p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs',
                        r.passed
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                          : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60'
                      )}
                    >
                      <div className="flex items-center gap-2.5 font-mono">
                        {r.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        )}
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          Test #{i + 1}: {r.description}
                        </span>
                      </div>

                      {!r.passed && (
                        <div className="font-mono text-[11px] text-rose-700 dark:text-rose-300">
                          {r.error
                            ? `Xato: ${r.error}`
                            : `Sizning natijangiz: ${r.actual} (Kutilgan: ${r.expected})`}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
