'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ShieldCheck, Award, CheckCircle2, ArrowLeft,
  User, School, UserCheck, Calendar, Sparkles, AlertTriangle
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AuthModal from '@/components/ui/AuthModal';

function VerifyContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id') || '';
  const name = searchParams.get('name') || '';
  const grade = searchParams.get('grade') || '11-A sinf';
  const school = searchParams.get('school') || '11-sonli ixtisoslashtirilgan maktab';
  const teacher = searchParams.get('teacher') || 'Rustam Karimov';
  const date = searchParams.get('date') || new Date().toLocaleDateString('uz-UZ');
  const score = searchParams.get('score') || '0';

  const isValid = id.startsWith('ITLAB-11-') && name.trim().length > 0;

  return (
    <div className="max-w-2xl mx-auto w-full">
      <Link
        href="/sertifikat"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Sertifikat sahifasiga qaytish
      </Link>

      {isValid ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border-2 border-emerald-500/40 shadow-xl space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <ShieldCheck className="w-10 h-10" />
            </div>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Rasmiy Tasdiqlangan Sertifikat
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {name}
            </h1>
            <p className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
              Sertifikat ID: {id}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1.5 mb-1">
                <User className="w-3.5 h-3.5" />
                Sinfi
              </span>
              <p className="font-bold text-sm text-slate-900 dark:text-white">{grade}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1.5 mb-1">
                <School className="w-3.5 h-3.5" />
                Ta&apos;lim muassasasi
              </span>
              <p className="font-bold text-sm text-slate-900 dark:text-white">{school}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1.5 mb-1">
                <UserCheck className="w-3.5 h-3.5" />
                Mas&apos;ul ustoz
              </span>
              <p className="font-bold text-sm text-slate-900 dark:text-white">{teacher}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1.5 mb-1">
                <Calendar className="w-3.5 h-3.5" />
                Berilgan sana &amp; Ball
              </span>
              <p className="font-bold text-sm text-slate-900 dark:text-white">
                {date} · {score} XP
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center gap-3 text-xs text-blue-800 dark:text-blue-200">
            <Award className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>
              Ushbu sertifikat <strong>IT LAB 11</strong> o&apos;quv platformasi tomonidan 11-sinf IT dasturini muvaffaqiyatli o&apos;zlashtirgan bitiruvchiga taqdim etilgan.
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-amber-300 dark:border-amber-700 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white">
            Sertifikat ma&apos;lumotlari topilmadi
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Tekshirish uchun to&apos;liq sertifikat havolasidan foydalaning yoki o&apos;z sertifikatingizni yarating.
          </p>
          <Link
            href="/sertifikat"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
          >
            <Sparkles className="w-4 h-4" />
            Sertifikat yaratish
          </Link>
        </div>
      )}
    </div>
  );
}

export default function VerifyCertificatePage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Navbar />
      <AuthModal />
      <main className="flex-1 px-4 sm:px-6 py-12 flex items-center">
        <Suspense
          fallback={
            <div className="max-w-2xl mx-auto text-center text-sm text-slate-500">
              Sertifikat tekshirilmoqda...
            </div>
          }
        >
          <VerifyContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
