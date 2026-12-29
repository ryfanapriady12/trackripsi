'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  Map,
  BookMarked,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Copy,
  Check,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';

interface SubTask {
  id: string;
  title: string;
  desc?: string;
  done: boolean;
}

interface Milestone {
  id: string;
  title: string;
  subtitle: string;
  status: string;
  deadline?: string;
  subTasks?: SubTask[];
}

export default function DashboardPage() {
  const [firstName, setFirstName] = useState<string>('Mahasiswa');
  const [activePhase, setActivePhase] = useState<string>('Bab 1 Pendahuluan');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Semua progres awal mulai dari 0%
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [completedChapters, setCompletedChapters] = useState<number>(0);
  const [totalChapters, setTotalChapters] = useState<number>(5);
  const [activeTaskDone, setActiveTaskDone] = useState<number>(0);
  const [activeTaskTotal, setActiveTaskTotal] = useState<number>(0);
  const [activeTaskTitle, setActiveTaskTitle] = useState<string>(
    'Belum ada target aktif — silakan tambahkan di Roadmap'
  );
  const [nextDeadline, setNextDeadline] = useState<string>('Belum diatur');

  // State Fact-Check awal mulai dari 0%
  const [citationVerified, setCitationVerified] = useState<number>(0);
  const [citationUnverified, setCitationUnverified] = useState<number>(0);
  const [citationPercent, setCitationPercent] = useState<number>(0);

  // Daftar ringkas bab (default belum dimulai)
  const [chapterSummary, setChapterSummary] = useState<
    { label: string; status: 'Completed' | 'In Progress' | 'Locked' }[]
  >([
    { label: 'Bab 1 Pendahuluan', status: 'In Progress' },
    { label: 'Bab 2 Tinjauan Pustaka', status: 'Locked' },
    { label: 'Bab 3 Metodologi', status: 'Locked' },
    { label: 'Bab 4 Hasil & Pembahasan', status: 'Locked' },
  ]);

  useEffect(() => {
    // 1. Ambil nama depan dari localStorage
    const savedName = localStorage.getItem('trackripsi_user_name');
    if (savedName && savedName.trim()) {
      setFirstName(savedName.trim().split(' ')[0]);
    }

    // 2. Sinkronkan dengan sesi Supabase Auth terbaru
    const loadSupabaseUser = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        const fullName = data?.user?.user_metadata?.full_name;
        if (fullName && typeof fullName === 'string' && fullName.trim()) {
          setFirstName(fullName.trim().split(' ')[0]);
          localStorage.setItem('trackripsi_user_name', fullName.trim());
        }
      } catch {
        // Fallback ke localStorage
      }
    };
    loadSupabaseUser();

    // 3. Ambil fase aktif dari localStorage
    const savedPhase = localStorage.getItem('trackripsi_active_phase');
    if (savedPhase && savedPhase.trim()) {
      setActivePhase(savedPhase.trim());
    }

    // 4. Ambil ringkasan progres dari milestones jika user sudah punya data
    try {
      const rawMilestones = localStorage.getItem('trackripsi_milestones');
      if (rawMilestones) {
        const milestones: Milestone[] = JSON.parse(rawMilestones);
        if (Array.isArray(milestones) && milestones.length > 0) {
          const coreChapters = milestones.filter((m) =>
            m.title.toLowerCase().startsWith('bab')
          );
          if (coreChapters.length > 0) {
            const doneCount = coreChapters.filter(
              (m) => m.status === 'Completed'
            ).length;
            setCompletedChapters(doneCount);
            setTotalChapters(coreChapters.length);
            setProgressPercent(
              Math.round((doneCount / coreChapters.length) * 100)
            );
          }

          setChapterSummary(
            milestones.slice(0, 4).map((m) => ({
              label: `${m.title} ${m.subtitle}`,
              status:
                m.status === 'Completed'
                  ? 'Completed'
                  : m.status === 'In Progress'
                  ? 'In Progress'
                  : 'Locked',
            }))
          );

          const current =
            milestones.find((m) => m.status === 'In Progress') || milestones[0];
          if (current) {
            setActivePhase(`${current.title} ${current.subtitle}`);
            if (current.deadline) {
              setNextDeadline(current.deadline);
            }
            const tasks = Array.isArray(current.subTasks)
              ? current.subTasks
              : [];
            setActiveTaskTotal(tasks.length);
            setActiveTaskDone(tasks.filter((t) => t.done).length);
            if (tasks.length > 0) {
              const firstPending = tasks.find((t) => !t.done) || tasks[0];
              setActiveTaskTitle(firstPending.title);
            }
          }
        }
      }
    } catch {
      // Tetap gunakan default 0%
    }

    // 5. Ambil ringkasan Fact-Check jika ada
    try {
      const rawCitations = localStorage.getItem('trackripsi_citations');
      if (rawCitations) {
        const items = JSON.parse(rawCitations);
        if (Array.isArray(items) && items.length > 0) {
          const verified = items.filter((c) => c.verified).length;
          const unverified = items.length - verified;
          setCitationVerified(verified);
          setCitationUnverified(unverified);
          setCitationPercent(Math.round((verified / items.length) * 100));
        }
      }
    } catch {
      // Tetap 0%
    }

    const handlePhaseUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail?.trim()) {
        setActivePhase(customEvent.detail.trim());
      }
    };
    window.addEventListener('trackripsi:phase-updated', handlePhaseUpdate);
    return () =>
      window.removeEventListener('trackripsi:phase-updated', handlePhaseUpdate);
  }, []);

  const quickPrompts = [
    {
      id: 1,
      tag: '#LatarBelakangKualitatif',
      desc: 'Menyusun alur urgensi fenomena sosial/pengalaman...',
      text: 'Bantu saya menyusun kerangka latar belakang penelitian kualitatif tentang fenomena [TOPIK] dengan alur: konteks umum, kesenjangan penelitian, dan urgensi studi. Jangan membuat sitasi fiktif.',
    },
    {
      id: 2,
      tag: '#RumusanMasalahKualitatif',
      desc: 'Mengubah topik menjadi pertanyaan terbuka (...',
      text: 'Ubah topik penelitian [TOPIK] menjadi 3 rumusan masalah kualitatif berbentuk pertanyaan terbuka (bagaimana/mengapa) yang fokus pada pengalaman partisipan.',
    },
  ];

  const handleCopyPrompt = (id: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 text-black">
      {/* Banner Selamat Datang */}
      <section className="bg-blue-100 border border-blue-300 rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <span className="inline-block px-3.5 py-1 rounded-full bg-blue-600 text-white text-xs font-extrabold shadow-sm">
            Fokus Tahap Saat Ini: {activePhase}
          </span>
          <h1 className="text-3xl font-extrabold text-black tracking-tight">
            Selamat Datang, {firstName}!
          </h1>
          <p className="text-sm font-medium text-black leading-relaxed">
            Mulai langkah pertamamu dengan menyusun target bab di Progress
            Roadmap, manfaatkan Ethical Prompt Library, dan verifikasi setiap
            kutipan sebelum dimasukkan ke naskah Tugas Akhir.
          </p>
        </div>

        {/* Kartu Target Aktif */}
        <div className="bg-white border border-slate-400 rounded-2xl p-4 shadow-sm w-full lg:w-80 shrink-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-extrabold">
              {activeTaskDone}/{activeTaskTotal} Target Selesai
            </span>
            <span className="text-xs font-extrabold text-black">
              {activePhase.split(' ')[0]}
            </span>
          </div>

          <div className="flex items-start gap-2 text-xs font-bold text-black">
            <CheckCircle2
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                activeTaskTotal > 0 && activeTaskDone === activeTaskTotal
                  ? 'text-emerald-600'
                  : 'text-slate-400'
              }`}
            />
            <span className="leading-snug">{activeTaskTitle}</span>
          </div>

          <div className="pt-2 border-t border-slate-300 flex items-center justify-between text-[11px]">
            <span className="font-medium text-black">
              Mode pantau (ubah di Roadmap)
            </span>
            <Link
              href="/dashboard/roadmap"
              className="font-extrabold text-black hover:text-blue-700 hover:underline inline-flex items-center gap-0.5"
            >
              Kelola →
            </Link>
          </div>
        </div>
      </section>

      {/* Grid 3 Kartu Utama */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kartu 1: Progress Roadmap */}
        <div className="bg-white rounded-2xl border border-slate-400 border-t-4 border-t-blue-600 p-5 shadow-sm flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-black">
                  Progress Roadmap
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-extrabold">
                {progressPercent}% Complete
              </span>
            </div>

            <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <ul className="space-y-2 text-xs font-bold text-black">
              {chapterSummary.map((item, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      item.status === 'Completed'
                        ? 'bg-emerald-600'
                        : item.status === 'In Progress'
                        ? 'bg-blue-600'
                        : 'bg-slate-400'
                    }`}
                  />
                  <span>
                    {item.label} (
                    {item.status === 'Completed'
                      ? 'Selesai'
                      : item.status === 'In Progress'
                      ? 'Aktif'
                      : 'Belum Dimulai'}
                    )
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            <div className="text-xs">
              <p className="font-semibold text-black flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-black" />
                <span>
                  Next Deadline ({completedChapters}/{totalChapters} Bab)
                </span>
              </p>
              <p className="font-extrabold text-black mt-0.5">{nextDeadline}</p>
            </div>
            <Link
              href="/dashboard/roadmap"
              className="px-3.5 py-2 rounded-xl border border-slate-400 bg-white hover:bg-slate-100 text-xs font-extrabold text-black transition whitespace-nowrap"
            >
              View Roadmap
            </Link>
          </div>
        </div>

        {/* Kartu 2: Ethical Prompt Library (Tetap 100 Templates) */}
        <div className="bg-white rounded-2xl border border-slate-400 border-t-4 border-t-amber-500 p-5 shadow-sm flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-black" />
                <h2 className="text-base font-extrabold text-black">
                  Ethical Prompt Library
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-amber-400 text-black text-[11px] font-extrabold border border-amber-500">
                100 Templates
              </span>
            </div>

            <div className="space-y-3">
              {quickPrompts.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl border border-slate-300 bg-slate-50 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-black truncate">
                      {p.tag}
                    </p>
                    <p className="text-[11px] font-medium text-black truncate mt-0.5">
                      {p.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(p.id, p.text)}
                    className="px-3 py-1.5 rounded-lg border border-slate-400 bg-white hover:bg-slate-100 text-xs font-bold text-black inline-flex items-center gap-1 shrink-0 cursor-pointer transition"
                  >
                    {copiedId === p.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-black" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/dashboard/prompts"
            className="w-full py-2.5 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
          >
            <span>Manage Library</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Kartu 3: Fact-Check Verification (Mulai dari 0%) */}
        <div className="bg-white rounded-2xl border border-slate-400 border-t-4 border-t-rose-600 p-5 shadow-sm flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-black" />
                <h2 className="text-base font-extrabold text-black">
                  Fact-Check Verification
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[11px] font-extrabold">
                {citationUnverified} Unverified
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-extrabold text-black">
                Citation Verification ({citationPercent}%)
              </p>
              <div className="w-full h-2.5 bg-rose-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-600 rounded-full transition-all duration-300"
                  style={{ width: `${citationPercent}%` }}
                />
              </div>
            </div>

            <ul className="space-y-2 text-xs font-bold text-black">
              <li className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  {citationUnverified} kutipan memerlukan verifikasi manual
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{citationVerified} kutipan AI telah diverifikasi</span>
              </li>
            </ul>
          </div>

          <div className="flex justify-end">
            <Link
              href="/dashboard/fact-check"
              className="px-4 py-2 rounded-xl border border-slate-400 bg-white hover:bg-slate-100 text-xs font-extrabold text-black transition"
            >
              Review Citations
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
