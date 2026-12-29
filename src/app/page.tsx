'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  GraduationCap,
  Route,
  BookMarked,
  ShieldCheck,
  Brain,
  Target,
  Layers,
  Code2,
  ArrowRight,
  LogIn,
  UserPlus,
  KeyRound,
  CheckCircle2,
  ArrowLeft,
  AlertCircle,
  Loader2,
} from 'lucide-react';

const DEFAULT_DEMO_THESIS_TITLE =
  'RANCANG BANGUN DASHBOARD PEMANTAUAN PROGRES TUGAS AKHIR BERBASIS SELF-REGULATED LEARNING DENGAN PENDEKATAN USER-CENTERED DESIGN';

function getOffsetDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const DEMO_MILESTONES = [
  {
    id: 1,
    title: 'Bab 1',
    subtitle: 'Pendahuluan',
    status: 'Completed',
    isMainChapter: true,
    startDate: getOffsetDate(-60),
    endDate: getOffsetDate(-31),
    subTasks: [
      {
        id: 101,
        title: 'Latar Belakang & Studi Pendahuluan SITH ITB',
        desc: 'Data survei 87,5% AI anxiety & 100% kebutuhan dashboard',
        done: true,
      },
      {
        id: 102,
        title: 'Perumusan, Batasan, & Tujuan Penelitian',
        desc: 'Fokus mahasiswa tingkat akhir ITB',
        done: true,
      },
    ],
  },
  {
    id: 2,
    title: 'Bab 2',
    subtitle: 'Tinjauan Pustaka',
    status: 'Completed',
    isMainChapter: true,
    startDate: getOffsetDate(-30),
    endDate: getOffsetDate(-1),
    subTasks: [
      {
        id: 201,
        title: 'Matriks Keaslian Penelitian (18 Jurnal)',
        desc: 'Komparasi CiteCheck, CoVe, RegEx, dan RAG',
        done: true,
      },
      {
        id: 202,
        title: 'Landasan Teori SRL, UCD, & NLP RegEx',
        desc: 'Kerangka kontrol kognitif sistem',
        done: true,
      },
    ],
  },
  {
    id: 3,
    title: 'Bab 3',
    subtitle: 'Metodologi',
    status: 'Completed',
    isMainChapter: true,
    startDate: getOffsetDate(-15),
    endDate: getOffsetDate(-1),
    subTasks: [
      {
        id: 301,
        title: 'Penyusunan Desain Penelitian',
        desc: 'Pendekatan SDLC Prototyping & UCD',
        done: true,
      },
      {
        id: 302,
        title: 'Identifikasi Populasi & Sampel',
        desc: 'Mahasiswa tingkat akhir SITH ITB',
        done: true,
      },
      {
        id: 303,
        title: 'Instrumen Pengumpulan Data',
        desc: 'Skenario UAT & kuesioner SUS',
        done: true,
      },
    ],
  },
  {
    id: 4,
    title: 'Sempro',
    subtitle: 'Seminar Proposal',
    status: 'In Progress',
    isMainChapter: false,
    startDate: getOffsetDate(0),
    endDate: getOffsetDate(14),
    subTasks: [
      {
        id: 401,
        title: 'Finalisasi Draf Proposal & Slide Presentasi',
        desc: 'Persiapan sidang seminar proposal',
        done: false,
      },
    ],
  },
  {
    id: 5,
    title: 'Bab 4',
    subtitle: 'Hasil & Pembahasan',
    status: 'Locked',
    isMainChapter: true,
    startDate: getOffsetDate(15),
    endDate: getOffsetDate(45),
    subTasks: [
      {
        id: 501,
        title: 'Implementasi Web App & Pengujian UAT/SUS',
        desc: 'Evaluasi akurasi pola RegEx',
        done: false,
      },
    ],
  },
  {
    id: 6,
    title: 'Bab 5',
    subtitle: 'Kesimpulan & Saran',
    status: 'Locked',
    isMainChapter: true,
    startDate: getOffsetDate(46),
    endDate: getOffsetDate(75),
    subTasks: [
      {
        id: 601,
        title: 'Penarikan Kesimpulan & Laporan Akhir',
        desc: 'Finalisasi naskah skripsi',
        done: false,
      },
    ],
  },
];

const DEMO_NOTES = [
  {
    id: 1,
    lecturer: 'Siti Rokhmah, S.Kom., M.Kom',
    role: 'Dosen Pembimbing 1',
    date: '13 Okt 2026',
    chapterId: 3,
    chapterLabel: 'Bab 3 — Metodologi',
    point: 'Identifikasi Populasi & Sampel',
    detail:
      'Pastikan alasan pemilihan sampel purposive sampling sesuai dengan karakteristik populasi mahasiswa SITH ITB.',
  },
];

const DEMO_CITATIONS = [
  { id: 'c1', verified: true },
  { id: 'c2', verified: true },
  { id: 'c3', verified: true },
  { id: 'c4', verified: true },
  { id: 'c5', verified: false },
];

export default function HomePage() {
  const router = useRouter();
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regNim, setRegNim] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regThesisTitle, setRegThesisTitle] = useState('');

  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  const switchMode = (mode: 'login' | 'register' | 'forgot') => {
    setAuthMode(mode);
    setErrorMsg(null);
    setInfoMsg(null);
    setForgotSubmitted(false);
  };

  // Mode Demo: Logout dari Supabase & muat data demo 60% lengkap
  const handleOpenDemo = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Abaikan jika memang belum login
    }
    localStorage.setItem('trackripsi_user_name', 'Ryfan Apriady Arisyatama');
    localStorage.setItem('trackripsi_user_nim', '2026SIL01');
    localStorage.setItem('trackripsi_thesis_title', DEFAULT_DEMO_THESIS_TITLE);
    localStorage.setItem('trackripsi_active_phase', 'Sempro Seminar Proposal');
    localStorage.setItem('trackripsi_milestones', JSON.stringify(DEMO_MILESTONES));
    localStorage.setItem('trackripsi_dosen_notes', JSON.stringify(DEMO_NOTES));
    localStorage.setItem('trackripsi_citations', JSON.stringify(DEMO_CITATIONS));
    router.push('/dashboard');
  };

  // Login Akun Asli: bersihkan sisa data demo supaya mulai bersih 0%
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (error) {
        setErrorMsg(error.message || 'Email atau password salah.');
        setIsLoading(false);
        return;
      }

      // Bersihkan sisa data demo jika sebelumnya pernah membuka Mode Demo
      localStorage.removeItem('trackripsi_milestones');
      localStorage.removeItem('trackripsi_dosen_notes');
      localStorage.removeItem('trackripsi_citations');
      localStorage.removeItem('trackripsi_active_phase');

      const meta = data.user?.user_metadata;
      if (meta?.full_name) {
        localStorage.setItem('trackripsi_user_name', meta.full_name);
      }
      if (meta?.nim) {
        localStorage.setItem('trackripsi_user_nim', meta.nim);
      }
      if (meta?.thesis_title) {
        localStorage.setItem('trackripsi_thesis_title', meta.thesis_title);
      }

      router.push('/dashboard');
    } catch {
      setErrorMsg('Terjadi kesalahan saat mencoba masuk. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const cleanedTitle = regThesisTitle.trim();
    if (!cleanedTitle) return;

    if (regPassword.length < 6) {
      setErrorMsg('Password minimal 6 karakter.');
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: regEmail.trim(),
        password: regPassword,
        options: {
          data: {
            full_name: regName.trim(),
            nim: regNim.trim(),
            thesis_title: cleanedTitle,
          },
        },
      });

      if (error) {
        setErrorMsg(error.message || 'Gagal mendaftar. Periksa kembali data kamu.');
        setIsLoading(false);
        return;
      }

      // Pastikan akun baru mulai bersih dari 0%
      localStorage.removeItem('trackripsi_milestones');
      localStorage.removeItem('trackripsi_dosen_notes');
      localStorage.removeItem('trackripsi_citations');
      localStorage.removeItem('trackripsi_active_phase');

      localStorage.setItem('trackripsi_thesis_title', cleanedTitle);
      if (regName.trim()) {
        localStorage.setItem('trackripsi_user_name', regName.trim());
      }
      if (regNim.trim()) {
        localStorage.setItem('trackripsi_user_nim', regNim.trim());
      }

      if (data.session) {
        router.push('/dashboard');
      } else {
        setInfoMsg(
          'Pendaftaran berhasil! Silakan cek inbox/spam email kamu untuk verifikasi akun sebelum Log In.'
        );
        setAuthMode('login');
        setLoginEmail(regEmail.trim());
      }
    } catch {
      setErrorMsg('Terjadi kesalahan saat mendaftar. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;

    setErrorMsg(null);
    setIsLoading(true);

    try {
      const redirectUrl = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(
        forgotEmail.trim(),
        {
          redirectTo: redirectUrl,
        }
      );

      if (error) {
        setErrorMsg(error.message || 'Gagal mengirim tautan reset password.');
        setIsLoading(false);
        return;
      }

      setForgotSubmitted(true);
    } catch {
      setErrorMsg('Terjadi kesalahan saat mengirim permintaan reset password.');
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-black flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-300 shadow-[0_1px_4px_rgba(15,23,42,0.05)]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 text-white p-2 rounded-lg shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl text-black tracking-tight">
              Trackripsi
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-black">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-blue-700 transition cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('srl-guide')}
              className="hover:text-blue-700 transition cursor-pointer"
            >
              SRL Guide
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-blue-700 transition cursor-pointer"
            >
              About
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                switchMode('login');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-4 py-2 text-xs font-extrabold rounded-xl border transition cursor-pointer ${
                authMode === 'login'
                  ? 'bg-slate-100 text-black border-slate-400'
                  : 'bg-white text-black border-slate-300 hover:bg-slate-100'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => {
                switchMode('register');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2 text-xs font-extrabold rounded-xl bg-blue-600 text-white border border-blue-700 hover:bg-blue-700 transition shadow-sm cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section + Kartu Login / Registrasi */}
      <section className="max-w-7xl mx-auto px-6 py-14 lg:py-20 w-full grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 border border-blue-300 text-black text-xs font-extrabold">
            <Brain className="w-3.5 h-3.5 text-black" />
            <span>Platform Pemantauan Tugas Akhir Mahasiswa</span>
          </div>

          <h1 className="text-4xl lg:text-5xl font-extrabold text-black leading-tight tracking-tight">
            Kelola Pengerjaan Skripsi Terstruktur Berbasis Self-Regulated Learning
          </h1>

          <p className="text-base font-medium text-black leading-relaxed">
            Trackripsi membantu mahasiswa tingkat akhir mengelola progres bab,
            menyusun prompt AI yang etis, serta memverifikasi kutipan secara
            mandiri agar pengerjaan Tugas Akhir tetap terarah dan bebas
            kehilangan fokus.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => switchMode('register')}
              className="px-6 py-3 bg-blue-600 text-white font-extrabold text-sm rounded-xl border border-blue-700 hover:bg-blue-700 transition shadow-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Mulai Sekarang</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
            <button
              type="button"
              onClick={handleOpenDemo}
              className="px-6 py-3 bg-white text-black font-extrabold text-sm rounded-xl border border-slate-400 hover:bg-slate-100 transition shadow-sm cursor-pointer"
            >
              Lihat Demo Dashboard
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-md bg-blue-100 p-4 sm:p-5 rounded-3xl border border-blue-300 shadow-sm">
            <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-400 shadow-md">
              {authMode !== 'forgot' && (
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 border border-slate-300 rounded-xl mb-6">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className={`py-2 text-xs font-extrabold rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      authMode === 'login'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-black hover:bg-slate-200'
                    }`}
                  >
                    <LogIn className="w-3.5 h-3.5" /> Log In
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className={`py-2 text-xs font-extrabold rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      authMode === 'register'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-black hover:bg-slate-200'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Sign Up
                  </button>
                </div>
              )}

              {errorMsg && (
                <div className="mb-4 p-3 rounded-xl bg-rose-100 border border-rose-300 text-black text-xs font-bold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}
              {infoMsg && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-100 border border-emerald-300 text-black text-xs font-bold flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{infoMsg}</span>
                </div>
              )}

              {authMode === 'login' && (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-black">
                      Masuk ke Akun
                    </h2>
                    <p className="text-xs font-semibold text-black mt-0.5">
                      Lanjutkan progres pengerjaan Tugas Akhir kamu
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-black mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="nama@students.itb.ac.id"
                      className="w-full px-3.5 py-2.5 text-sm font-medium text-black bg-white border border-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                      required
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-black">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail(loginEmail);
                          switchMode('forgot');
                        }}
                        className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
                      >
                        Lupa password?
                      </button>
                    </div>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Masukkan password..."
                      className="w-full px-3.5 py-2.5 text-sm font-medium text-black bg-white border border-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 bg-blue-600 text-white text-sm font-extrabold rounded-xl border border-blue-700 hover:bg-blue-700 transition shadow-sm cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Memproses...</span>
                      </>
                    ) : (
                      <span>Log In</span>
                    )}
                  </button>
                </form>
              )}

              {authMode === 'register' && (
                <form onSubmit={handleRegister} className="space-y-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-black">
                      Buat Akun Baru
                    </h2>
                    <p className="text-xs font-semibold text-black mt-0.5">
                      Lengkapi data diri dan judul skripsi awal kamu
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-black mb-1">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Nama lengkap"
                        className="w-full px-3 py-2 text-xs font-medium text-black bg-white border border-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-black mb-1">
                        NIM
                      </label>
                      <input
                        type="text"
                        value={regNim}
                        onChange={(e) => setRegNim(e.target.value)}
                        placeholder="Contoh: 2026SIL01"
                        className="w-full px-3 py-2 text-xs font-medium text-black bg-white border border-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-black mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="nama@students.itb.ac.id"
                      className="w-full px-3 py-2 text-xs font-medium text-black bg-white border border-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-black mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full px-3 py-2 text-xs font-medium text-black bg-white border border-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-black mb-1">
                      Judul Skripsi / Tugas Akhir
                    </label>
                    <textarea
                      rows={3}
                      value={regThesisTitle}
                      onChange={(e) => setRegThesisTitle(e.target.value)}
                      placeholder="Tulis judul sementara atau judul tetap penelitianmu..."
                      className="w-full px-3 py-2 text-xs font-medium text-black bg-white border border-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 leading-snug"
                      required
                    />
                    <p className="text-[11px] font-semibold text-black mt-1">
                      * Tenang, jika ada typo kamu tetap bisa mengedit judul ini di
                      halaman Dashboard setelah login.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 bg-blue-600 text-white text-sm font-extrabold rounded-xl border border-blue-700 hover:bg-blue-700 transition shadow-sm cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Mendaftarkan...</span>
                      </>
                    ) : (
                      <span>Daftar &amp; Masuk Dashboard</span>
                    )}
                  </button>
                </form>
              )}

              {authMode === 'forgot' && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-black hover:text-blue-700 transition cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Kembali ke Log In
                  </button>

                  {forgotSubmitted ? (
                    <div className="bg-emerald-100 border border-emerald-300 rounded-2xl p-4 text-center space-y-2.5">
                      <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-extrabold text-black">
                        Tautan Reset Terkirim!
                      </h3>
                      <p className="text-xs font-medium text-black leading-relaxed">
                        Kami telah mengirim instruksi reset password ke{' '}
                        <strong>{forgotEmail}</strong>. Silakan cek kotak masuk
                        atau folder spam email kamu.
                      </p>
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="w-full py-2.5 mt-2 bg-black text-white text-xs font-extrabold rounded-xl hover:bg-slate-800 transition cursor-pointer"
                      >
                        Kembali ke Halaman Login
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleForgotPassword} className="space-y-4">
                      <div>
                        <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-3">
                          <KeyRound className="w-5 h-5" />
                        </div>
                        <h2 className="text-xl font-extrabold text-black">
                          Lupa Password?
                        </h2>
                        <p className="text-xs font-semibold text-black mt-0.5 leading-relaxed">
                          Masukkan email yang terdaftar untuk menerima tautan reset
                          password akun Trackripsi kamu.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-black mb-1">
                          Email Terdaftar
                        </label>
                        <input
                          type="email"
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          placeholder="nama@students.itb.ac.id"
                          className="w-full px-3.5 py-2.5 text-sm font-medium text-black bg-white border border-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-2.5 bg-blue-600 text-white text-sm font-extrabold rounded-xl border border-blue-700 hover:bg-blue-700 transition shadow-sm cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Mengirim...</span>
                          </>
                        ) : (
                          <span>Kirim Tautan Reset</span>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section: Features */}
      <section
        id="features"
        className="bg-slate-100 border-t border-b border-slate-300 py-16 px-6"
      >
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-10">
            <span className="inline-block px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-extrabold mb-3">
              Features
            </span>
            <h2 className="text-3xl font-extrabold text-black tracking-tight">
              Tiga Pilar Utama Pendamping Tugas Akhir
            </h2>
            <p className="text-sm font-medium text-black mt-2 leading-relaxed">
              Dirancang khusus untuk kebutuhan mahasiswa tingkat akhir agar setiap
              tahap penulisan berjalan sistematis, etis, dan terukur.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-400 border-t-4 border-t-blue-600 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-4">
                <Route className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-extrabold text-black mb-2">
                Progress Roadmap
              </h3>
              <p className="text-xs font-medium text-black leading-relaxed">
                Pantau progres Bab 1 hingga Bab 5 dan Seminar Proposal lengkap
                dengan manajemen sub-poin target, rentang deadline, dan indikator
                status pengerjaan.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-400 border-t-4 border-t-amber-500 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-black border border-amber-500 flex items-center justify-center mb-4">
                <BookMarked className="w-5 h-5 text-black" />
              </div>
              <h3 className="text-lg font-extrabold text-black mb-2">
                Ethical Prompt Library
              </h3>
              <p className="text-xs font-medium text-black leading-relaxed">
                Koleksi 100 template prompt (50 Kualitatif &amp; 50 Kuantitatif)
                untuk menggunakan Generative AI secara etis sebagai asisten berpikir,
                bukan pengganti penulis.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-400 border-t-4 border-t-rose-600 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-extrabold text-black mb-2">
                Fact-Check Verification
              </h3>
              <p className="text-xs font-medium text-black leading-relaxed">
                Bantu identifikasi kutipan dan klaim yang perlu diverifikasi manual
                untuk mencegah risiko halusinasi referensi dan menjaga integritas
                akademik.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section: SRL Guide */}
      <section id="srl-guide" className="py-16 px-6 bg-white">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-3xl">
            <span className="inline-block px-3 py-1 rounded-full bg-black text-white text-xs font-extrabold mb-3">
              SRL Guide
            </span>
            <h2 className="text-3xl font-extrabold text-black tracking-tight">
              Apa Itu SRL &amp; Kenapa Trackripsi Menggabungkannya dengan UCD
              dan SDLC Prototyping?
            </h2>
            <p className="text-sm font-medium text-black mt-3 leading-relaxed">
              <strong>Self-Regulated Learning (SRL)</strong> adalah kemampuan
              mahasiswa dalam merencanakan, memantau, dan mengevaluasi proses
              belajarnya secara mandiri. Dalam penyusunan Tugas Akhir, banyak
              mahasiswa kehilangan arah atau terlalu bergantung pada AI tanpa
              kontrol. Trackripsi hadir untuk mengembalikan kendali tersebut ke
              tangan mahasiswa melalui 3 tahapan SRL:
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-blue-100 border border-blue-300">
              <p className="text-xs font-extrabold uppercase tracking-wider text-black mb-1">
                Tahap 1 • Forethought
              </p>
              <h3 className="text-base font-extrabold text-black mb-2">
                Perencanaan &amp; Target
              </h3>
              <p className="text-xs font-medium text-black leading-relaxed">
                Mahasiswa menetapkan tujuan per bab, memecahnya menjadi sub-poin
                kecil, serta menentukan tenggat waktu melalui{' '}
                <strong>Progress Roadmap</strong>.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-amber-100 border border-amber-300">
              <p className="text-xs font-extrabold uppercase tracking-wider text-black mb-1">
                Tahap 2 • Performance
              </p>
              <h3 className="text-base font-extrabold text-black mb-2">
                Pelaksanaan Terarah
              </h3>
              <p className="text-xs font-medium text-black leading-relaxed">
                Saat menulis, mahasiswa dibantu{' '}
                <strong>Ethical Prompt Library</strong> agar interaksi dengan AI
                tetap kritis, terstruktur, dan jujur secara akademik.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-100 border border-emerald-300">
              <p className="text-xs font-extrabold uppercase tracking-wider text-black mb-1">
                Tahap 3 • Self-Reflection
              </p>
              <h3 className="text-base font-extrabold text-black mb-2">
                Evaluasi &amp; Verifikasi
              </h3>
              <p className="text-xs font-medium text-black leading-relaxed">
                Mahasiswa meninjau ulang hasil tulisan melalui{' '}
                <strong>Fact-Check Verification</strong> dan riwayat{' '}
                <strong>Log Aktivitas</strong> untuk memastikan kualitas naskah.
              </p>
            </div>
          </div>

          <div className="bg-slate-100 border border-slate-400 rounded-2xl p-6">
            <h3 className="text-lg font-extrabold text-black mb-4">
              Kenapa Tidak Hanya SDLC Prototyping atau UCD Saja?
            </h3>
            <p className="text-xs font-medium text-black mb-5 leading-relaxed">
              Ketiga konsep tersebut tidak saling menggantikan, melainkan memiliki
              peran yang berbeda dan saling melengkapi dalam pembangunan Trackripsi:
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-400">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-black" />
                  <h4 className="text-sm font-extrabold text-black">
                    SRL (Landasan Konsep)
                  </h4>
                </div>
                <p className="text-xs font-medium text-black leading-relaxed">
                  Menjawab <strong>&ldquo;fitur apa yang dibutuhkan mahasiswa?&rdquo;</strong>{' '}
                  SRL menjadi dasar psikologis dan pedagogis yang menentukan adanya
                  roadmap, prompt etis, dan cek verifikasi.
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-400">
                <div className="flex items-center gap-2 mb-2">
                  <Layers className="w-4 h-4 text-black" />
                  <h4 className="text-sm font-extrabold text-black">
                    UCD (Pendekatan Desain)
                  </h4>
                </div>
                <p className="text-xs font-medium text-black leading-relaxed">
                  Menjawab <strong>&ldquo;bagaimana agar nyaman dipakai?&rdquo;</strong>{' '}
                  User-Centered Design memastikan tampilan bersih, mudah dipahami,
                  dan sesuai alur kerja nyata mahasiswa tingkat akhir.
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-400">
                <div className="flex items-center gap-2 mb-2">
                  <Code2 className="w-4 h-4 text-black" />
                  <h4 className="text-sm font-extrabold text-black">
                    SDLC Prototyping (Metode Build)
                  </h4>
                </div>
                <p className="text-xs font-medium text-black leading-relaxed">
                  Menjawab <strong>&ldquo;bagaimana sistem ini dibangun?&rdquo;</strong>{' '}
                  Prototyping memungkinkan aplikasi dirancang bertahap, diuji cepat
                  kepada pengguna, lalu disempurnakan dari umpan balik.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: About */}
      <section
        id="about"
        className="bg-blue-100 border-t border-blue-300 py-14 px-6"
      >
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-extrabold">
            About Trackripsi
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-black">
            Dibangun untuk Mahasiswa Tingkat Akhir
          </h2>
          <p className="text-sm font-medium text-black leading-relaxed">
            Trackripsi merupakan dashboard pemantauan progres Tugas Akhir berbasis{' '}
            <strong>Self-Regulated Learning</strong> dengan pendekatan{' '}
            <strong>User-Centered Design</strong>. Sistem ini dirancang agar
            mahasiswa dapat mengelola ritme pengerjaan skripsi secara mandiri,
            transparan, dan menjunjung tinggi integritas akademik.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-300 py-6 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-bold text-black">
          <p>&copy; 2026 Trackripsi. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-blue-700 cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('srl-guide')}
              className="hover:text-blue-700 cursor-pointer"
            >
              SRL Guide
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-blue-700 cursor-pointer"
            >
              About
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
