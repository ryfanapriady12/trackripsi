'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  LayoutDashboard,
  Map,
  BookMarked,
  ShieldCheck,
  Search,
  Bell,
  Flag,
  GraduationCap,
  LogOut,
  User,
  KeyRound,
  ChevronDown,
  X,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Pencil,
  Check,
  History,
  Trash2,
} from 'lucide-react';

interface MotivationalQuote {
  text: string;
  source: string;
}

interface ActivityLog {
  id: number;
  action: string;
  detail: string;
  timestamp: string;
  category: 'Roadmap' | 'Prompt' | 'Fact-Check' | 'Profil' | 'Sistem';
}

interface SearchResultItem {
  id: string;
  type: 'Roadmap' | 'Prompt' | 'Log';
  title: string;
  subtitle: string;
  href: string;
}

const DEFAULT_THESIS_TITLE =
  'RANCANG BANGUN DASHBOARD PEMANTAUAN PROGRES TUGAS AKHIR BERBASIS SELF-REGULATED LEARNING DENGAN PENDEKATAN USER-CENTERED DESIGN';

const THESIS_QUOTES: MotivationalQuote[] = [
  {
    text: 'Tuhan tidak akan membebani hamba-Nya melainkan sesuai dengan kesanggupannya.',
    source: 'QS. Al-Baqarah: 286',
  },
  {
    text: 'Sesungguhnya bersama kesulitan itu ada kemudahan. Maka apabila engkau telah selesai dari satu urusan, tetaplah bekerja keras.',
    source: 'QS. Al-Insyirah: 6–7',
  },
  {
    text: 'Barangsiapa bersungguh-sungguh (Man Jadda Wajada), maka ia pasti akan mendapatkannya.',
    source: 'Pepatah Arab',
  },
  {
    text: 'Skripsi yang baik bukanlah skripsi yang sempurna di kepala, melainkan skripsi yang selesai diketik satu paragraf demi satu paragraf.',
    source: 'Pejuang Tugas Akhir',
  },
  {
    text: 'Tidak perlu menunggu semuanya terasa mudah untuk melangkah; mulailah dari satu halaman hari ini.',
    source: 'Self-Regulated Learning',
  },
  {
    text: 'Revisi dari dosen pembimbing bukanlah tanda kegagalan, melainkan peta jalan menuju naskah yang lebih matang.',
    source: 'Akademik & Ketekunan',
  },
  {
    text: 'Sedikit demi sedikit, lama-lama menjadi bukit. Satu kutipan terverifikasi hari ini menyelamatkanmu dari kepanikan esok hari.',
    source: 'Integritas Riset',
  },
  {
    text: 'Allah tidak melihat seberapa cepat engkau sampai, tetapi seberapa ikhlas dan gigih engkau bertahan dalam prosesnya.',
    source: 'Pengingat Diri',
  },
  {
    text: 'Lelahmu dalam mencari ilmu dan menyusun karya ilmiah adalah bagian dari ibadah yang bernilai tinggi.',
    source: 'Semangat Menuntut Ilmu',
  },
  {
    text: 'Fokus pada progres hari ini, sekecil apa pun itu. Konsistensi selalu mengalahkan kecepatan yang sesaat.',
    source: 'Atomic Habits',
  },
];

const ACTIVITY_LOG_KEY = 'trackripsi_activity_logs';

function formatLogTime(date: Date = new Date()): string {
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function appendActivityLog(
  action: string,
  detail: string,
  category: ActivityLog['category']
): ActivityLog[] {
  const nowTimestamp = formatLogTime();
  let existing: ActivityLog[] = [];
  try {
    const raw = localStorage.getItem(ACTIVITY_LOG_KEY);
    if (raw) existing = JSON.parse(raw);
  } catch {
    existing = [];
  }

  // Cegah duplikasi log jika aksi, detail, dan waktunya sama persis dengan log paling atas
  if (
    existing.length > 0 &&
    existing[0].action === action &&
    existing[0].detail === detail &&
    existing[0].timestamp === nowTimestamp
  ) {
    return existing;
  }

  const newEntry: ActivityLog = {
    id: Date.now(),
    action,
    detail,
    timestamp: nowTimestamp,
    category,
  };

  const updated = [newEntry, ...existing].slice(0, 30);
  localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event('trackripsi:activity-updated'));
  return updated;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [activePhase, setActivePhase] = useState<string>('Bab 3 Metodologi');
  const activePhaseRef = useRef<string>('Bab 3 Metodologi');
  const [quoteIndex, setQuoteIndex] = useState<number>(0);

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState<boolean>(false);
  const [isLogOpen, setIsLogOpen] = useState<boolean>(false);
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  const [activeModal, setActiveModal] = useState<'account' | 'password' | null>(null);
  const [userName, setUserName] = useState<string>('Ryfan Apriady Arisyatama');
  const [userNim, setUserNim] = useState<string>('2026SIL01');
  const [thesisTitle, setThesisTitle] = useState<string>(DEFAULT_THESIS_TITLE);

  // State Edit Inline Judul Tugas Akhir
  const [isEditingThesisTitle, setIsEditingThesisTitle] = useState<boolean>(false);
  const [draftThesisTitle, setDraftThesisTitle] = useState<string>(DEFAULT_THESIS_TITLE);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const profileRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Interval rotasi quotes setiap 2 menit
  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % THESIS_QUOTES.length);
    }, 120000);
    return () => clearInterval(interval);
  }, []);

  // Muat Phase, Data User (Supabase -> fallback localStorage), Judul TA, dan Log Aktivitas
  useEffect(() => {
    const savedPhase = localStorage.getItem('trackripsi_active_phase');
    if (savedPhase) {
      setActivePhase(savedPhase);
      activePhaseRef.current = savedPhase;
    }

    const savedName = localStorage.getItem('trackripsi_user_name');
    if (savedName && savedName.trim()) {
      setUserName(savedName.trim());
    }

    const savedNim = localStorage.getItem('trackripsi_user_nim');
    if (savedNim && savedNim.trim()) {
      setUserNim(savedNim.trim());
    }

    const savedTitle = localStorage.getItem('trackripsi_thesis_title');
    if (savedTitle && savedTitle.trim()) {
      setThesisTitle(savedTitle.trim());
      setDraftThesisTitle(savedTitle.trim());
    }

    // Sinkronkan dari sesi Supabase Auth jika user sedang login
    const syncSupabaseUser = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        const meta = data?.user?.user_metadata;
        if (!meta) return;

        if (meta.full_name && typeof meta.full_name === 'string') {
          setUserName(meta.full_name);
          localStorage.setItem('trackripsi_user_name', meta.full_name);
        }
        if (meta.nim && typeof meta.nim === 'string') {
          setUserNim(meta.nim);
          localStorage.setItem('trackripsi_user_nim', meta.nim);
        }
        if (meta.thesis_title && typeof meta.thesis_title === 'string') {
          setThesisTitle(meta.thesis_title);
          setDraftThesisTitle(meta.thesis_title);
          localStorage.setItem('trackripsi_thesis_title', meta.thesis_title);
        }
      } catch {
        // Biarkan memakai data localStorage / demo default jika offline
      }
    };

    syncSupabaseUser();

    const loadLogs = () => {
      try {
        const raw = localStorage.getItem(ACTIVITY_LOG_KEY);
        if (raw) {
          setActivityLogs(JSON.parse(raw));
        } else {
          const initial: ActivityLog[] = [
            {
              id: 1,
              action: 'Sesi Dimulai',
              detail: 'Membuka dashboard pemantauan Trackripsi',
              timestamp: formatLogTime(),
              category: 'Sistem',
            },
          ];
          setActivityLogs(initial);
          localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(initial));
        }
      } catch {
        setActivityLogs([]);
      }
    };

    loadLogs();

    const handlePhaseUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      const nextPhase = customEvent.detail?.trim();
      if (!nextPhase) return;

      const prevPhase = activePhaseRef.current;
      if (nextPhase !== prevPhase) {
        activePhaseRef.current = nextPhase;
        setActivePhase(nextPhase);
        appendActivityLog(
          'Fase Aktif Berubah',
          `${prevPhase} → ${nextPhase}`,
          'Roadmap'
        );
      }
    };

    window.addEventListener('trackripsi:phase-updated', handlePhaseUpdate);
    window.addEventListener('trackripsi:activity-updated', loadLogs);
    return () => {
      window.removeEventListener('trackripsi:phase-updated', handlePhaseUpdate);
      window.removeEventListener('trackripsi:activity-updated', loadLogs);
    };
  }, []);

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
      if (logRef.current && !logRef.current.contains(event.target as Node)) {
        setIsLogOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Hasil Global Search real-time dari localStorage
  const searchResults = useMemo<SearchResultItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const results: SearchResultItem[] = [];

    try {
      const rawMilestones = localStorage.getItem('trackripsi_milestones');
      if (rawMilestones) {
        const milestones = JSON.parse(rawMilestones);
        if (Array.isArray(milestones)) {
          for (const m of milestones) {
            if (`${m.title} ${m.subtitle}`.toLowerCase().includes(q)) {
              results.push({
                id: `m-${m.id}`,
                type: 'Roadmap',
                title: `${m.title} — ${m.subtitle}`,
                subtitle: `Status: ${m.status}`,
                href: '/dashboard/roadmap',
              });
            }
            if (Array.isArray(m.subTasks)) {
              for (const t of m.subTasks) {
                if (`${t.title} ${t.desc}`.toLowerCase().includes(q)) {
                  results.push({
                    id: `t-${t.id}`,
                    type: 'Roadmap',
                    title: t.title,
                    subtitle: `${m.title} • ${t.done ? 'Selesai' : 'Belum selesai'}`,
                    href: '/dashboard/roadmap',
                  });
                }
              }
            }
          }
        }
      }
    } catch {
      // Abaikan JSON error
    }

    try {
      const rawPrompts = localStorage.getItem('trackripsi_prompts');
      if (rawPrompts) {
        const prompts = JSON.parse(rawPrompts);
        if (Array.isArray(prompts)) {
          for (const p of prompts) {
            if (
              `${p.tag} ${p.category} ${p.desc} ${p.promptText} ${p.chapter || ''} ${p.method || ''}`
                .toLowerCase()
                .includes(q)
            ) {
              results.push({
                id: `p-${p.id}`,
                type: 'Prompt',
                title: p.tag,
                subtitle: `${p.method || 'Umum'} • ${p.chapter || p.category} — ${p.desc}`,
                href: '/dashboard/prompts',
              });
            }
          }
        }
      }
    } catch {
      // Abaikan JSON error
    }

    for (const log of activityLogs) {
      if (`${log.action} ${log.detail}`.toLowerCase().includes(q)) {
        results.push({
          id: `l-${log.id}`,
          type: 'Log',
          title: log.action,
          subtitle: `${log.timestamp} — ${log.detail}`,
          href: pathname,
        });
      }
    }

    return results.slice(0, 10);
  }, [searchQuery, activityLogs, pathname]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleNextQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % THESIS_QUOTES.length);
  };

  const handleStartEditThesisTitle = () => {
    setDraftThesisTitle(thesisTitle);
    setIsEditingThesisTitle(true);
  };

  const handleSaveThesisTitle = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftThesisTitle.trim();
    if (!cleaned) return;
    if (cleaned !== thesisTitle) {
      setThesisTitle(cleaned);
      localStorage.setItem('trackripsi_thesis_title', cleaned);

      // Update ke Supabase jika user sedang login
      try {
        const { data } = await supabase.auth.getUser();
        if (data?.user) {
          await supabase.auth.updateUser({
            data: { thesis_title: cleaned },
          });
        }
      } catch {
        // Tetap tersimpan di localStorage
      }

      const updatedLogs = appendActivityLog(
        'Edit Judul Tugas Akhir',
        cleaned.slice(0, 60) + (cleaned.length > 60 ? '...' : ''),
        'Profil'
      );
      setActivityLogs(updatedLogs);
      showToast('Judul Tugas Akhir berhasil diperbarui.');
    }
    setIsEditingThesisTitle(false);
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = userName.trim();
    const cleanedNim = userNim.trim();
    const cleanedTitle = thesisTitle.trim();

    localStorage.setItem('trackripsi_user_name', cleanedName);
    localStorage.setItem('trackripsi_user_nim', cleanedNim);
    localStorage.setItem('trackripsi_thesis_title', cleanedTitle);

    try {
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        await supabase.auth.updateUser({
          data: {
            full_name: cleanedName,
            nim: cleanedNim,
            thesis_title: cleanedTitle,
          },
        });
      }
    } catch {
      // Tetap tersimpan di localStorage
    }

    setActiveModal(null);
    const updatedLogs = appendActivityLog(
      'Edit Informasi Akun',
      `Profil diperbarui (${cleanedName})`,
      'Profil'
    );
    setActivityLogs(updatedLogs);
    showToast('Informasi akun berhasil diperbarui.');
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 6) {
      alert('Password baru minimal 6 karakter.');
      return;
    }
    if (newPass !== confirmPass) {
      alert('Konfirmasi password baru tidak cocok!');
      return;
    }

    try {
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        const { error } = await supabase.auth.updateUser({ password: newPass });
        if (error) {
          alert(error.message || 'Gagal mengubah password.');
          return;
        }
      }
    } catch {
      // Abaikan pada mode demo
    }

    setOldPass('');
    setNewPass('');
    setConfirmPass('');
    setActiveModal(null);
    const updatedLogs = appendActivityLog(
      'Ubah Password',
      'Password akun berhasil diperbarui',
      'Profil'
    );
    setActivityLogs(updatedLogs);
    showToast('Password berhasil diubah.');
  };

  const handleClearLogs = () => {
    const empty: ActivityLog[] = [];
    setActivityLogs(empty);
    localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(empty));
    showToast('Log aktivitas dibersihkan.');
  };

  const handleLogout = async () => {
    if (window.confirm('Apakah Anda yakin ingin keluar (Logout) dari Trackripsi?')) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Abaikan jika mode demo
      }
      router.push('/');
    }
  };

  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  const currentQuote = THESIS_QUOTES[quoteIndex];

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Progress Roadmap', href: '/dashboard/roadmap', icon: Map },
    { name: 'Ethical Prompt Library', href: '/dashboard/prompts', icon: BookMarked },
    { name: 'Fact-Check Verification', href: '/dashboard/fact-check', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex text-black relative">
      {/* Notifikasi Toast Singkat */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-black text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold flex items-center gap-2 border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modal Informasi Akun */}
      {activeModal === 'account' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-400 shadow-2xl max-w-md w-full p-6 text-black">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-black" />
                <h3 className="text-base font-extrabold text-black">Informasi Akun Mahasiswa</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1 text-black hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAccount} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-black mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-400 rounded-lg text-black bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-black mb-1">NIM</label>
                <input
                  type="text"
                  value={userNim}
                  onChange={(e) => setUserNim(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-400 rounded-lg text-black bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-black mb-1">Judul Tugas Akhir</label>
                <textarea
                  rows={3}
                  value={thesisTitle}
                  onChange={(e) => setThesisTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-400 rounded-lg text-black bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 font-bold text-black bg-slate-200 border border-slate-400 rounded-lg hover:bg-slate-300 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ubah Password */}
      {activeModal === 'password' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-400 shadow-2xl max-w-md w-full p-6 text-black">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-black" />
                <h3 className="text-base font-extrabold text-black">Ubah Password</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1 text-black hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePassword} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-black mb-1">Password Lama</label>
                <input
                  type="password"
                  value={oldPass}
                  onChange={(e) => setOldPass(e.target.value)}
                  placeholder="Masukkan password saat ini..."
                  className="w-full px-3 py-2 border border-slate-400 rounded-lg text-black placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-black mb-1">Password Baru</label>
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Minimal 6 karakter..."
                  className="w-full px-3 py-2 border border-slate-400 rounded-lg text-black placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-black mb-1">
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Ulangi password baru..."
                  className="w-full px-3 py-2 border border-slate-400 rounded-lg text-black placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 font-bold text-black bg-slate-200 border border-slate-400 rounded-lg hover:bg-slate-300 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-300 shadow-[1px_0_4px_rgba(15,23,42,0.05)] flex flex-col justify-between p-4 shrink-0">
        <div>
          <Link
            href="/dashboard"
            title="Kembali ke Halaman Utama Dashboard"
            className="flex items-center gap-2.5 px-3 py-2.5 mb-6 rounded-xl hover:bg-slate-100 border border-transparent hover:border-slate-300 transition group"
          >
            <div className="bg-blue-600 text-white p-2 rounded-lg shadow-sm group-hover:bg-blue-700 transition">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-lg text-black tracking-tight">
              Trackripsi
            </span>
          </Link>

          <p className="px-3 text-[11px] font-extrabold uppercase tracking-wider text-black mb-2">
            Workspace
          </p>
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition border ${
                    isActive
                      ? 'bg-blue-600 text-white border-blue-700 font-bold shadow-sm'
                      : 'text-black border-transparent hover:bg-slate-100 hover:border-slate-300 font-semibold'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-black'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bagian Bawah Sidebar */}
        <div className="space-y-3 mt-6">
          <div className="bg-blue-100 p-3.5 rounded-xl border border-blue-300 shadow-sm text-xs relative">
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-black">
                <Sparkles className="w-3 h-3 text-black" /> Pengingat Harian
              </span>
              <button
                type="button"
                onClick={handleNextQuote}
                title="Ganti kutipan penyemangat"
                className="p-1 text-black hover:bg-blue-200 rounded-md transition cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
            <p className="italic font-medium text-black leading-relaxed text-[11px]">
              &ldquo;{currentQuote.text}&rdquo;
            </p>
            <p className="text-[10px] font-extrabold text-black mt-2">
              — {currentQuote.source}
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-400 shadow-sm text-xs">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-black">
                Tugas Akhir Saya
              </p>
              {!isEditingThesisTitle && (
                <button
                  type="button"
                  onClick={handleStartEditThesisTitle}
                  title="Edit judul Tugas Akhir"
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition cursor-pointer"
                >
                  <Pencil className="w-2.5 h-2.5" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            {isEditingThesisTitle ? (
              <form onSubmit={handleSaveThesisTitle} className="space-y-2">
                <textarea
                  rows={5}
                  value={draftThesisTitle}
                  onChange={(e) => setDraftThesisTitle(e.target.value)}
                  className="w-full px-2.5 py-2 text-[11px] font-semibold text-black bg-white border border-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 leading-snug"
                  placeholder="Masukkan judul Tugas Akhir..."
                  required
                />
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsEditingThesisTitle(false)}
                    className="px-2 py-1 text-[10px] font-bold text-black bg-slate-200 border border-slate-400 hover:bg-slate-300 rounded-md cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-2.5 py-1 text-[10px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3 h-3" /> Simpan
                  </button>
                </div>
              </form>
            ) : (
              <p className="font-bold text-black leading-snug text-[11px] break-words">
                {thesisTitle}
              </p>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-300 shadow-[0_1px_4px_rgba(15,23,42,0.05)] px-8 flex items-center justify-between gap-4">
          {/* Global Search */}
          <div className="relative w-80" ref={searchRef}>
            <Search className="w-4 h-4 text-black absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              placeholder="Cari bab, prompt, atau log aktivitas..."
              className="w-full pl-9 pr-8 py-1.5 text-sm bg-white border border-slate-400 rounded-lg text-black font-medium placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-black hover:bg-slate-200 rounded p-0.5 cursor-pointer"
                title="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Dropdown Hasil Pencarian */}
            {isSearchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-400 rounded-2xl shadow-xl z-40 overflow-hidden">
                <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-300 flex items-center justify-between text-[11px] font-extrabold text-black">
                  <span>Hasil Pencarian</span>
                  <span>{searchResults.length} ditemukan</span>
                </div>

                {searchResults.length === 0 ? (
                  <p className="p-4 text-xs font-medium text-black text-center">
                    Tidak ada hasil untuk &ldquo;{searchQuery}&rdquo;.
                  </p>
                ) : (
                  <ul className="max-h-72 overflow-y-auto divide-y divide-slate-200">
                    {searchResults.map((res) => (
                      <li key={res.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setIsSearchFocused(false);
                            setSearchQuery('');
                            router.push(res.href);
                          }}
                          className="w-full px-3.5 py-2.5 text-left hover:bg-blue-50 transition flex items-start justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-black truncate">
                              {res.title}
                            </p>
                            <p className="text-[11px] font-medium text-black truncate">
                              {res.subtitle}
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-black text-white text-[10px] font-bold shrink-0">
                            {res.type}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/roadmap"
              title="Klik untuk melihat detail Progress Roadmap"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-600 text-white border border-blue-700 hover:bg-blue-700 transition shadow-sm whitespace-nowrap"
            >
              <Flag className="w-3.5 h-3.5 text-white" /> Phase: {activePhase}
            </Link>

            {/* Lonceng Log Aktivitas User */}
            <div className="relative" ref={logRef}>
              <button
                type="button"
                onClick={() => setIsLogOpen((prev) => !prev)}
                className="relative p-2 text-black hover:bg-slate-200 border border-transparent hover:border-slate-300 rounded-lg transition cursor-pointer"
                title="Log Aktivitas User"
              >
                <Bell className="w-4 h-4" />
                {activityLogs.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                    {activityLogs.length > 9 ? '9+' : activityLogs.length}
                  </span>
                )}
              </button>

              {isLogOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-400 shadow-xl z-40 overflow-hidden text-xs text-black">
                  <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-300 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-extrabold">
                      <History className="w-3.5 h-3.5" />
                      <span>Log Aktivitas</span>
                    </div>
                    {activityLogs.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearLogs}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Bersihkan
                      </button>
                    )}
                  </div>

                  {activityLogs.length === 0 ? (
                    <p className="p-5 text-center font-medium text-black">
                      Belum ada aktivitas tercatat.
                    </p>
                  ) : (
                    <ul className="max-h-72 overflow-y-auto divide-y divide-slate-200">
                      {activityLogs.map((log) => (
                        <li key={log.id} className="px-4 py-2.5 hover:bg-slate-50">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="font-extrabold text-black">{log.action}</span>
                            <span className="text-[10px] font-semibold text-black whitespace-nowrap">
                              {log.timestamp}
                            </span>
                          </div>
                          <p className="text-[11px] font-medium text-black leading-snug">
                            {log.detail}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Profil */}
            <div className="relative pl-3 border-l border-slate-400" ref={profileRef}>
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 text-left py-1 px-2 rounded-xl border border-transparent hover:border-slate-300 hover:bg-slate-100 transition cursor-pointer"
                title="Pengaturan Profil & Akun"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-extrabold shrink-0 shadow-sm">
                  {initials || 'U'}
                </div>
                <div className="text-xs">
                  <p className="font-extrabold text-black">{userName}</p>
                  <p className="text-black font-semibold">Mahasiswa • {userNim}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-black" />
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-400 shadow-xl py-2 z-40 text-xs text-black">
                  <div className="px-4 py-2 border-b border-slate-300">
                    <p className="font-extrabold text-black truncate">{userName}</p>
                    <p className="text-[11px] font-semibold text-black">NIM: {userNim}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setActiveModal('account');
                    }}
                    className="w-full px-4 py-2.5 text-left text-black hover:bg-slate-100 flex items-center gap-2.5 font-bold cursor-pointer"
                  >
                    <User className="w-4 h-4 text-black" />
                    Informasi Akun
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setActiveModal('password');
                    }}
                    className="w-full px-4 py-2.5 text-left text-black hover:bg-slate-100 flex items-center gap-2.5 font-bold cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4 text-black" />
                    Ubah Password
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Keluar / Logout"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 border border-rose-700 rounded-xl transition cursor-pointer shadow-sm"
            >
              <LogOut className="w-4 h-4 text-white" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </header>

        <main className="p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
