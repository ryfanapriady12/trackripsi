'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Lock,
  Unlock,
  CheckCircle2,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  Calendar,
  AlertTriangle,
  RotateCcw,
  FileText,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface SubTask {
  id: number;
  title: string;
  desc: string;
  done: boolean;
}

interface Milestone {
  id: number;
  title: string;
  subtitle: string;
  status: 'Completed' | 'In Progress' | 'Upcoming' | 'Locked';
  isMainChapter: boolean;
  startDate: string;
  endDate: string;
  subTasks: SubTask[];
}

interface DosenNote {
  id: number;
  lecturer: string;
  role: string;
  date: string;
  chapterId: number;
  chapterLabel: string;
  point: string;
  detail: string;
}

function getOffsetDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return formatDateLocal(d);
}

function formatDateLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateLocal(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatShortID(dateStr: string): string {
  const d = parseDateLocal(dateStr);
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// Semua awal mulai dari 0% bersih
const INITIAL_MILESTONES: Milestone[] = [
  {
    id: 1,
    title: 'Bab 1',
    subtitle: 'Pendahuluan',
    status: 'In Progress',
    isMainChapter: true,
    startDate: '2026-12-29',
    endDate: '2027-01-28',
    subTasks: [
      {
        id: 101,
        title: 'Latar Belakang Masalah',
        desc: 'Susun konteks umum, kesenjangan penelitian, dan urgensi topik',
        done: false,
      },
      {
        id: 102,
        title: 'Rumusan, Batasan, & Tujuan Penelitian',
        desc: 'Definisikan pertanyaan penelitian dan ruang lingkup studi',
        done: false,
      },
    ],
  },
  {
    id: 2,
    title: 'Bab 2',
    subtitle: 'Tinjauan Pustaka',
    status: 'Locked',
    isMainChapter: true,
    startDate: '2027-01-29',
    endDate: '2027-02-27',
    subTasks: [
      {
        id: 201,
        title: 'Studi Literatur & Penelitian Terdahulu',
        desc: 'Rangkum jurnal relevan untuk mendukung landasan teori',
        done: false,
      },
      {
        id: 202,
        title: 'Kerangka Pemikiran / Landasan Teori',
        desc: 'Susun konsep utama yang digunakan dalam Tugas Akhir',
        done: false,
      },
    ],
  },
  {
    id: 3,
    title: 'Bab 3',
    subtitle: 'Metodologi',
    status: 'Locked',
    isMainChapter: true,
    startDate: '2027-02-28',
    endDate: '2027-03-29',
    subTasks: [
      {
        id: 301,
        title: 'Desain & Alur Penelitian',
        desc: 'Tentukan metode penelitian dan tahapan pengerjaan',
        done: false,
      },
      {
        id: 302,
        title: 'Instrumen & Pengumpulan Data',
        desc: 'Siapkan instrumen pengujian atau kuesioner penelitian',
        done: false,
      },
    ],
  },
  {
    id: 4,
    title: 'Sempro',
    subtitle: 'Seminar Proposal',
    status: 'Locked',
    isMainChapter: false,
    startDate: '2027-03-30',
    endDate: '2027-04-13',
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
    startDate: '2027-04-14',
    endDate: '2027-05-14',
    subTasks: [
      {
        id: 501,
        title: 'Implementasi / Pengolahan Data & Analisis',
        desc: 'Sajikan hasil penelitian dan pembahasan mendalam',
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
    startDate: '2027-05-15',
    endDate: '2027-06-07',
    subTasks: [
      {
        id: 601,
        title: 'Penarikan Kesimpulan & Laporan Akhir',
        desc: 'Finalisasi seluruh naskah skripsi',
        done: false,
      },
    ],
  },
];

// Catatan revisi awal kosong (bersih untuk pengguna baru)
const INITIAL_NOTES: DosenNote[] = [];

function evaluateChapterSchedule(milestone: Milestone, todayDate: Date | null) {
  if (milestone.status === 'Completed') {
    return {
      label: `${milestone.title} Selesai`,
      detailText: 'Tepat waktu / Terverifikasi',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dotClass: 'bg-emerald-500',
    };
  }

  if (!todayDate) {
    return {
      label: 'Memuat jadwal...',
      detailText: 'Menghitung sisa hari',
      badgeClass: 'bg-slate-50 text-slate-600 border-slate-200',
      dotClass: 'bg-slate-400',
    };
  }

  const today = new Date(todayDate);
  today.setHours(0, 0, 0, 0);

  const start = parseDateLocal(milestone.startDate);
  const end = parseDateLocal(milestone.endDate);

  const totalDuration = Math.max(
    1,
    Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
  );

  const overdueDays = Math.floor(
    (today.getTime() - end.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (overdueDays >= 11) {
    return {
      label: 'Terlambat (> 10 Hari)',
      detailText: `Lewat ${overdueDays} hari dari batas`,
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-300',
      dotClass: 'bg-rose-600',
    };
  }

  if (overdueDays >= 1 && overdueDays <= 10) {
    return {
      label: 'Waspada (Lewat 1–10 Hari)',
      detailText: `Lewat ${overdueDays} hari dari batas`,
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-300',
      dotClass: 'bg-amber-500',
    };
  }

  const remainingDays = Math.abs(overdueDays);
  return {
    label: `On Track (${totalDuration} Hari)`,
    detailText:
      remainingDays === 0 ? 'Batas akhir hari ini' : `Sisa ${remainingDays} hari`,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  };
}

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const DAY_NAMES_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const ROLE_OPTIONS = [
  'Dosen Pembimbing 1',
  'Dosen Pembimbing 2',
  'Dosen Penguji',
  'Koordinator TA',
];

export default function RoadmapPage() {
  const [milestones, setMilestones] = useState<Milestone[]>(INITIAL_MILESTONES);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<number>(1);
  const [isFactCheckCompleted, setIsFactCheckCompleted] = useState<boolean>(false);

  // State Modal Konfirmasi & Peringatan Belum Lengkap
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [showIncompleteModal, setShowIncompleteModal] = useState<boolean>(false);

  // State Single Range Calendar Popover (statis agar lolos prerender Next.js 16)
  const [isRangePickerOpen, setIsRangePickerOpen] = useState<boolean>(false);
  const [viewMonth, setViewMonth] = useState<Date>(() => new Date(2026, 0, 1));
  const [todayDate, setTodayDate] = useState<Date | null>(null);
  const [draftStart, setDraftStart] = useState<string | null>(null);
  const [draftEnd, setDraftEnd] = useState<string | null>(null);
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  // State Form Tambah Sub-Tugas
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');

  // State Edit Inline Sub-Tugas
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState('');
  const [editTaskDesc, setEditTaskDesc] = useState('');

  // State CRUD Catatan Revisi Dosen
  const [notes, setNotes] = useState<DosenNote[]>(INITIAL_NOTES);
  const [lecturerOptions, setLecturerOptions] = useState<string[]>([]);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [noteLecturer, setNoteLecturer] = useState('');
  const [noteRole, setNoteRole] = useState('Dosen Pembimbing 1');
  const [noteChapterId, setNoteChapterId] = useState<number>(1);
  const [notePoint, setNotePoint] = useState<string>('');
  const [noteDetail, setNoteDetail] = useState('');

  // State Edit Catatan Revisi Dosen
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editNoteLecturer, setEditNoteLecturer] = useState('');
  const [editNoteRole, setEditNoteRole] = useState('Dosen Pembimbing 1');
  const [editNoteChapterId, setEditNoteChapterId] = useState<number>(1);
  const [editNotePoint, setEditNotePoint] = useState('');
  const [editNoteDetail, setEditNoteDetail] = useState('');

  // Muat state milestones tersimpan saat halaman dibuka
  useEffect(() => {
    const now = new Date();
    setViewMonth(now);
    setTodayDate(now);
    try {
      const saved = localStorage.getItem('trackripsi_milestones');
      if (saved) {
        const parsed: Milestone[] = JSON.parse(saved);
        setMilestones(parsed);
        const currentActive = parsed.find((m) => m.status === 'In Progress');
        if (currentActive) {
          setSelectedMilestoneId(currentActive.id);
          setNoteChapterId(currentActive.id);
        }
      }
      const savedNotes = localStorage.getItem('trackripsi_dosen_notes');
      if (savedNotes) {
        const parsedNotes: DosenNote[] = JSON.parse(savedNotes);
        setNotes(parsedNotes);
        const uniqueLecturers = Array.from(
          new Set(parsedNotes.map((n) => n.lecturer).filter(Boolean))
        );
        if (uniqueLecturers.length > 0) {
          setLecturerOptions(uniqueLecturers);
          setNoteLecturer(uniqueLecturers[0]);
        }
      }
    } catch {
      // Abaikan jika JSON invalid
    }
    setIsHydrated(true);
  }, []);

  const activeMilestone =
    milestones.find((m) => m.id === selectedMilestoneId) || milestones[0];

  const incompleteTasks = useMemo(
    () => activeMilestone.subTasks.filter((t) => !t.done),
    [activeMilestone]
  );

  const addNoteChapterObj = useMemo(
    () => milestones.find((m) => m.id === noteChapterId) || milestones[0],
    [milestones, noteChapterId]
  );

  const editNoteChapterObj = useMemo(
    () => milestones.find((m) => m.id === editNoteChapterId) || milestones[0],
    [milestones, editNoteChapterId]
  );

  useEffect(() => {
    if (isAddingNote) {
      const tasks = addNoteChapterObj?.subTasks || [];
      if (tasks.length > 0 && !tasks.some((t) => t.title === notePoint)) {
        setNotePoint(tasks[0].title);
      } else if (tasks.length === 0) {
        setNotePoint('Umum / Seluruh Bab');
      }
    }
  }, [isAddingNote, addNoteChapterObj, notePoint]);

  useEffect(() => {
    if (!isHydrated) return;

    localStorage.setItem('trackripsi_milestones', JSON.stringify(milestones));
    window.dispatchEvent(new Event('trackripsi:data-updated'));

    const currentInProgress =
      milestones.find((m) => m.status === 'In Progress') ||
      milestones.find((m) => m.status !== 'Completed');

    const phaseLabel = currentInProgress
      ? `${currentInProgress.title} ${currentInProgress.subtitle}`
      : 'Semua Tahap Selesai (100%)';

    localStorage.setItem('trackripsi_active_phase', phaseLabel);
    window.dispatchEvent(
      new CustomEvent('trackripsi:phase-updated', { detail: phaseLabel })
    );
  }, [milestones, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem('trackripsi_dosen_notes', JSON.stringify(notes));
  }, [notes, isHydrated]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsRangePickerOpen(false);
      }
    }
    if (isRangePickerOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isRangePickerOpen]);

  const openRangePicker = () => {
    setDraftStart(activeMilestone.startDate);
    setDraftEnd(activeMilestone.endDate);
    setHoverDate(null);
    setViewMonth(parseDateLocal(activeMilestone.startDate));
    setIsRangePickerOpen((prev) => !prev);
  };

  const handleSelectDay = (dateStr: string) => {
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(dateStr);
      setDraftEnd(null);
    } else {
      let finalStart = draftStart;
      let finalEnd = dateStr;
      if (dateStr < draftStart) {
        finalStart = dateStr;
        finalEnd = draftStart;
      }
      setDraftStart(finalStart);
      setDraftEnd(finalEnd);

      setMilestones((prev) =>
        prev.map((m) =>
          m.id === activeMilestone.id
            ? { ...m, startDate: finalStart, endDate: finalEnd }
            : m
        )
      );
    }
  };

  const applyPresetDuration = (days: number) => {
    const baseStart = draftStart || activeMilestone.startDate;
    const startObj = parseDateLocal(baseStart);
    const endObj = new Date(startObj);
    endObj.setDate(startObj.getDate() + (days - 1));
    const newEnd = formatDateLocal(endObj);

    setDraftStart(baseStart);
    setDraftEnd(newEnd);
    setMilestones((prev) =>
      prev.map((m) =>
        m.id === activeMilestone.id
          ? { ...m, startDate: baseStart, endDate: newEnd }
          : m
      )
    );
  };

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (string | null)[] = [];
    for (let i = 0; i < firstDayIndex; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(formatDateLocal(new Date(year, month, day)));
    }
    return cells;
  }, [viewMonth]);

  const { progressPercent, completedChaptersCount, totalChaptersCount } = useMemo(() => {
    const mainChapters = milestones.filter((m) => m.isMainChapter);
    const completed = mainChapters.filter((m) => m.status === 'Completed').length;
    const percent = Math.round((completed / mainChapters.length) * 100);
    return {
      progressPercent: percent,
      completedChaptersCount: completed,
      totalChaptersCount: mainChapters.length,
    };
  }, [milestones]);

  const activeScheduleStatus = useMemo(
    () => evaluateChapterSchedule(activeMilestone, todayDate),
    [activeMilestone, todayDate]
  );

  // --- HANDLER SUB-TUGAS (CRUD) ---
  const handleAddSubTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newItem: SubTask = {
      id: Date.now(),
      title: newTaskTitle.trim(),
      desc: newTaskDesc.trim() || 'Poin pengerjaan / revisi bab',
      done: false,
    };

    setMilestones((prev) =>
      prev.map((m) =>
        m.id === activeMilestone.id
          ? { ...m, subTasks: [...m.subTasks, newItem] }
          : m
      )
    );
    setNewTaskTitle('');
    setNewTaskDesc('');
  };

  const toggleSubTaskDone = (taskId: number) => {
    setMilestones((prev) =>
      prev.map((m) =>
        m.id === activeMilestone.id
          ? {
              ...m,
              subTasks: m.subTasks.map((t) =>
                t.id === taskId ? { ...t, done: !t.done } : t
              ),
            }
          : m
      )
    );
  };

  const startEditSubTask = (task: SubTask) => {
    setEditingTaskId(task.id);
    setEditTaskTitle(task.title);
    setEditTaskDesc(task.desc);
  };

  const saveEditSubTask = (taskId: number) => {
    if (!editTaskTitle.trim()) return;
    setMilestones((prev) =>
      prev.map((m) =>
        m.id === activeMilestone.id
          ? {
              ...m,
              subTasks: m.subTasks.map((t) =>
                t.id === taskId
                  ? { ...t, title: editTaskTitle.trim(), desc: editTaskDesc.trim() }
                  : t
              ),
            }
          : m
      )
    );
    setEditingTaskId(null);
  };

  const deleteSubTask = (taskId: number) => {
    setMilestones((prev) =>
      prev.map((m) =>
        m.id === activeMilestone.id
          ? { ...m, subTasks: m.subTasks.filter((t) => t.id !== taskId) }
          : m
      )
    );
  };

  const handleRequestCompleteMilestone = () => {
    if (incompleteTasks.length > 0) {
      setShowIncompleteModal(true);
      return;
    }
    setShowConfirmModal(true);
  };

  const confirmCompleteMilestone = () => {
    const nextId = activeMilestone.id + 1;
    setMilestones((prev) =>
      prev.map((m) => {
        if (m.id === activeMilestone.id) {
          return {
            ...m,
            status: 'Completed',
            subTasks: m.subTasks.map((t) => ({ ...t, done: true })),
          };
        }
        if (
          m.id === nextId &&
          (m.status === 'Locked' || m.status === 'Upcoming')
        ) {
          return { ...m, status: 'In Progress' };
        }
        return m;
      })
    );

    if (milestones.some((m) => m.id === nextId)) {
      setSelectedMilestoneId(nextId);
    }
    setShowConfirmModal(false);
  };

  const handleReopenForRevision = () => {
    setMilestones((prev) =>
      prev.map((m) =>
        m.id === activeMilestone.id ? { ...m, status: 'In Progress' } : m
      )
    );
  };

  // --- HANDLER CATATAN DOSEN ---
  const handleOpenAddNote = () => {
    if (!isAddingNote) {
      setNoteChapterId(activeMilestone.id);
      const defaultPoint =
        activeMilestone.subTasks.length > 0
          ? activeMilestone.subTasks[0].title
          : 'Umum / Seluruh Bab';
      setNotePoint(defaultPoint);
    }
    setIsAddingNote((prev) => !prev);
  };

  const handleChangeAddChapter = (newId: number) => {
    setNoteChapterId(newId);
    const targetChapter = milestones.find((m) => m.id === newId);
    if (targetChapter && targetChapter.subTasks.length > 0) {
      setNotePoint(targetChapter.subTasks[0].title);
    } else {
      setNotePoint('Umum / Seluruh Bab');
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteLecturer.trim() || !noteDetail.trim()) return;

    const cleanLecturer = noteLecturer.trim();
    if (!lecturerOptions.includes(cleanLecturer)) {
      setLecturerOptions((prev) => [...prev, cleanLecturer]);
    }

    const selectedChapter =
      milestones.find((m) => m.id === noteChapterId) || activeMilestone;

    const todayFormatted = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    setNotes((prev) => [
      {
        id: Date.now(),
        lecturer: cleanLecturer,
        role: noteRole,
        date: todayFormatted,
        chapterId: selectedChapter.id,
        chapterLabel: `${selectedChapter.title} — ${selectedChapter.subtitle}`,
        point: notePoint || 'Umum / Seluruh Bab',
        detail: noteDetail.trim(),
      },
      ...prev,
    ]);
    setNoteDetail('');
    setIsAddingNote(false);
  };

  const startEditNote = (note: DosenNote) => {
    setEditingNoteId(note.id);
    setEditNoteLecturer(note.lecturer);
    setEditNoteRole(note.role);
    setEditNoteChapterId(note.chapterId);
    setEditNotePoint(note.point);
    setEditNoteDetail(note.detail);
  };

  const handleChangeEditChapter = (newId: number) => {
    setEditNoteChapterId(newId);
    const targetChapter = milestones.find((m) => m.id === newId);
    if (targetChapter && targetChapter.subTasks.length > 0) {
      setEditNotePoint(targetChapter.subTasks[0].title);
    } else {
      setEditNotePoint('Umum / Seluruh Bab');
    }
  };

  const saveEditNote = (id: number) => {
    if (!editNoteLecturer.trim() || !editNoteDetail.trim()) return;

    const cleanLecturer = editNoteLecturer.trim();
    if (!lecturerOptions.includes(cleanLecturer)) {
      setLecturerOptions((prev) => [...prev, cleanLecturer]);
    }

    const selectedChapter =
      milestones.find((m) => m.id === editNoteChapterId) || activeMilestone;

    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              lecturer: cleanLecturer,
              role: editNoteRole,
              chapterId: selectedChapter.id,
              chapterLabel: `${selectedChapter.title} — ${selectedChapter.subtitle}`,
              point: editNotePoint || 'Umum / Seluruh Bab',
              detail: editNoteDetail.trim(),
            }
          : n
      )
    );
    setEditingNoteId(null);
  };

  const deleteNote = (id: number) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const effectiveRange = useMemo(() => {
    if (!draftStart) return { start: '', end: '' };
    if (draftEnd) return { start: draftStart, end: draftEnd };
    if (hoverDate) {
      return hoverDate < draftStart
        ? { start: hoverDate, end: draftStart }
        : { start: draftStart, end: hoverDate };
    }
    return { start: draftStart, end: draftStart };
  }, [draftStart, draftEnd, hoverDate]);

  return (
    <div className="space-y-6 relative text-slate-900">
      {/* Modal Peringatan Poin Bab Belum Lengkap */}
      {showIncompleteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6">
            <div className="flex items-start gap-3.5 mb-4">
              <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Selesaikan Dulu Poin di {activeMilestone.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  <strong>{activeMilestone.title}</strong> belum dapat diselesaikan karena masih ada{' '}
                  <strong>{incompleteTasks.length} poin</strong> yang belum dicentang. Silakan selesaikan dan centang semua poin berikut terlebih dahulu:
                </p>
              </div>
            </div>

            <div className="mb-4 p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 max-h-40 overflow-y-auto space-y-1.5">
              {incompleteTasks.map((t) => (
                <div key={t.id} className="flex items-start gap-2">
                  <span className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                  <span className="font-medium leading-snug">{t.title}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowIncompleteModal(false)}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition cursor-pointer"
              >
                Mengerti, Saya Selesaikan Dulu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Selesaikan Bab */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6">
            <div className="flex items-start gap-3.5 mb-4">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Konfirmasi Penyelesaian {activeMilestone.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Seluruh poin pada{' '}
                  <strong>
                    {activeMilestone.title} — {activeMilestone.subtitle}
                  </strong>{' '}
                  sudah tercentang. Apakah Anda yakin untuk menyelesaikan tahap ini dan membuka tahap berikutnya?
                </p>
              </div>
            </div>

            {!isFactCheckCompleted && (
              <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
                Catatan: Status <strong>Fact-Check Verification</strong> masih belum ditandai valid. Pastikan sitasi dan angka pada bab ini sudah Anda periksa.
              </div>
            )}

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmCompleteMilestone}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Ya, Selesaikan Bab
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header & Status Progress + Range Calendar Picker */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="shrink-0">
          <h1 className="text-2xl font-bold text-slate-900">Progress Roadmap &amp; Milestone TA</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Klik kartu Bab mana saja untuk mengatur rentang tanggal &amp; mengelola poin revisi.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 xl:ml-auto">
          <div className="px-3.5 py-2 bg-blue-50/70 border border-blue-200 rounded-xl">
            <div className="flex items-center justify-between gap-3 mb-1">
              <span className="text-[11px] font-bold uppercase text-blue-700">
                Progres ({completedChaptersCount}/{totalChaptersCount} Bab)
              </span>
              <span className="text-xs font-extrabold text-blue-700">{progressPercent}%</span>
            </div>
            <div className="w-36 bg-blue-200/70 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="relative" ref={pickerRef}>
            <button
              type="button"
              onClick={openRangePicker}
              className={`px-3.5 py-2 rounded-xl border text-left transition cursor-pointer hover:brightness-95 ${activeScheduleStatus.badgeClass}`}
              title="Klik untuk membuka kalender rentang tanggal"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <span className={`w-2 h-2 rounded-full ${activeScheduleStatus.dotClass}`} />
                <span>{activeMilestone.title}:</span>
                <span>{activeScheduleStatus.label}</span>
                <span>•</span>
                <span>{activeScheduleStatus.detailText}</span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5 text-[11px]">
                <Calendar className="w-3.5 h-3.5 opacity-80" />
                <span>Rentang:</span>
                <span className="font-semibold underline">
                  {formatShortID(activeMilestone.startDate)} s.d.{' '}
                  {formatShortID(activeMilestone.endDate)}
                </span>
              </div>
            </button>

            {isRangePickerOpen && (
              <div className="absolute right-0 mt-2 z-40 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl p-4 text-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <button
                    type="button"
                    onClick={() =>
                      setViewMonth(
                        new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1)
                      )
                    }
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-bold text-slate-900">
                    {MONTH_NAMES_ID[viewMonth.getMonth()]} {viewMonth.getFullYear()}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setViewMonth(
                        new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1)
                      )
                    }
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-[10px] text-center text-slate-500 bg-slate-50 py-1 px-2 rounded-md mb-2.5">
                  {!draftEnd
                    ? 'Klik tanggal akhir pada kalender untuk blok rentang'
                    : 'Klik tanggal mana saja untuk mengatur ulang rentang'}
                </p>

                <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400 mb-1">
                  {DAY_NAMES_ID.map((d) => (
                    <div key={d} className="py-1">
                      {d}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
                  {calendarDays.map((dateStr, idx) => {
                    if (!dateStr) {
                      return <div key={`empty-${idx}`} />;
                    }

                    const dayNumber = Number(dateStr.split('-')[2]);
                    const isStart = dateStr === effectiveRange.start;
                    const isEnd = dateStr === effectiveRange.end;
                    const isInBetween =
                      effectiveRange.start &&
                      effectiveRange.end &&
                      dateStr > effectiveRange.start &&
                      dateStr < effectiveRange.end;

                    let cellClasses =
                      'h-8 w-full flex items-center justify-center text-xs font-medium transition cursor-pointer ';

                    if (isStart && isEnd) {
                      cellClasses += 'bg-blue-600 text-white font-bold rounded-lg shadow-sm';
                    } else if (isStart) {
                      cellClasses += 'bg-blue-600 text-white font-bold rounded-l-lg shadow-sm';
                    } else if (isEnd) {
                      cellClasses += 'bg-blue-600 text-white font-bold rounded-r-lg shadow-sm';
                    } else if (isInBetween) {
                      cellClasses += 'bg-blue-100 text-blue-800';
                    } else {
                      cellClasses += 'hover:bg-slate-100 text-slate-700 rounded-lg';
                    }

                    return (
                      <button
                        key={dateStr}
                        type="button"
                        onClick={() => handleSelectDay(dateStr)}
                        onMouseEnter={() => setHoverDate(dateStr)}
                        className={cellClasses}
                      >
                        {dayNumber}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => applyPresetDuration(14)}
                    className="px-2.5 py-1 text-[10px] font-bold bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                  >
                    +14 Hari
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPresetDuration(30)}
                    className="px-2.5 py-1 text-[10px] font-bold bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                  >
                    +30 Hari
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRangePickerOpen(false)}
                    className="px-3 py-1 text-[10px] font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer ml-auto"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFactCheckCompleted((prev) => !prev)}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              isFactCheckCompleted
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
            title="Klik untuk toggle status Fact-Check"
          >
            {isFactCheckCompleted ? (
              <Unlock className="w-3.5 h-3.5" />
            ) : (
              <Lock className="w-3.5 h-3.5" />
            )}
            <span>Fact-Check: {isFactCheckCompleted ? 'Valid' : 'Terkunci'}</span>
          </button>
        </div>
      </div>

      {/* Horizontal Stepper Kartu Tahap TA */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-sm font-bold text-slate-900">Perjalanan Tugas Akhir</h2>
          <p className="text-xs text-slate-500">
            Pilih kartu tahap di bawah untuk melihat jadwal &amp; mengelola poin Bab tersebut
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {milestones.map((m) => {
            const isSelected = m.id === selectedMilestoneId;
            const sched = evaluateChapterSchedule(m, todayDate);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMilestoneId(m.id)}
                className={`relative p-4 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-between gap-2 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-100 shadow-sm'
                    : m.status === 'Completed'
                    ? 'border-emerald-200 bg-emerald-50/30 hover:border-emerald-300'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full absolute top-3 right-3 ${sched.dotClass}`} />

                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${
                    m.status === 'Completed'
                      ? 'bg-emerald-600 text-white'
                      : isSelected || m.status === 'In Progress'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {m.status === 'Completed' ? <Check className="w-5 h-5" /> : m.id}
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-900">{m.title}</p>
                  <p className="text-[11px] text-slate-500 leading-tight mt-0.5">{m.subtitle}</p>
                </div>

                <p className="text-[10px] text-slate-400 font-medium">
                  {formatShortID(m.startDate).slice(0, 6)} - {formatShortID(m.endDate).slice(0, 6)}
                </p>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    m.status === 'Completed'
                      ? 'bg-emerald-100 text-emerald-700'
                      : m.status === 'In Progress'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {m.status}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Panel Bawah: Detail Sub-Tugas & Catatan Revisi Dosen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Kiri: Sub-Tugas / Poin Bab Aktif */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase text-blue-600 tracking-wider">
                Milestone Dipilih
              </p>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                {activeMilestone.title} — {activeMilestone.subtitle}
              </h2>
            </div>

            {activeMilestone.status === 'Completed' ? (
              <button
                type="button"
                onClick={handleReopenForRevision}
                className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Buka Ulang untuk Revisi
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRequestCompleteMilestone}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                Selesaikan {activeMilestone.title}
              </button>
            )}
          </div>

          {/* Form Tambah Poin */}
          <form onSubmit={handleAddSubTask} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder={`Tambah poin baru / revisi di ${activeMilestone.title}...`}
              className="flex-1 px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="text"
              value={newTaskDesc}
              onChange={(e) => setNewTaskDesc(e.target.value)}
              placeholder="Keterangan singkat (opsional)..."
              className="sm:w-52 px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" /> Tambah
            </button>
          </form>

          {/* Daftar Sub-Tugas */}
          <div className="space-y-2.5">
            {activeMilestone.subTasks.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8 border border-dashed border-slate-200 rounded-xl">
                Belum ada poin tugas di {activeMilestone.title}. Silakan tambahkan di atas.
              </p>
            ) : (
              activeMilestone.subTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 transition flex items-start justify-between gap-3"
                >
                  {editingTaskId === task.id ? (
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={editTaskTitle}
                        onChange={(e) => setEditTaskTitle(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        value={editTaskDesc}
                        onChange={(e) => setEditTaskDesc(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingTaskId(null)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEditSubTask(task.id)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer"
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <label className="flex items-start gap-3 flex-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => toggleSubTaskDone(task.id)}
                          className="mt-0.5 w-4 h-4 accent-blue-600 cursor-pointer"
                        />
                        <div>
                          <p
                            className={`text-xs font-bold ${
                              task.done ? 'line-through text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{task.desc}</p>
                        </div>
                      </label>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditSubTask(task)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                          title="Edit poin"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSubTask(task.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          title="Hapus poin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Kanan: Catatan Revisi Dosen */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Catatan Revisi Dosen</h2>
            </div>
            <button
              type="button"
              onClick={handleOpenAddNote}
              className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg flex items-center gap-1 transition cursor-pointer"
            >
              {isAddingNote ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{isAddingNote ? 'Tutup' : 'Catatan'}</span>
            </button>
          </div>

          {isAddingNote && (
            <form
              onSubmit={handleAddNote}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs"
            >
              <input
                type="text"
                list="lecturer-list"
                value={noteLecturer}
                onChange={(e) => setNoteLecturer(e.target.value)}
                placeholder="Nama Dosen (contoh: Dr. Budi Santoso)"
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
                required
              />
              <datalist id="lecturer-list">
                {lecturerOptions.map((opt) => (
                  <option key={opt} value={opt} />
                ))}
              </datalist>

              <select
                value={noteRole}
                onChange={(e) => setNoteRole(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>

              <select
                value={noteChapterId}
                onChange={(e) => handleChangeAddChapter(Number(e.target.value))}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
              >
                {milestones.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} — {m.subtitle}
                  </option>
                ))}
              </select>

              <select
                value={notePoint}
                onChange={(e) => setNotePoint(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
              >
                {(addNoteChapterObj?.subTasks || []).map((t) => (
                  <option key={t.id} value={t.title}>
                    {t.title}
                  </option>
                ))}
                <option value="Umum / Seluruh Bab">Umum / Seluruh Bab</option>
              </select>

              <textarea
                rows={3}
                value={noteDetail}
                onChange={(e) => setNoteDetail(e.target.value)}
                placeholder="Isi catatan revisi dari dosen..."
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
                required
              />

              <button
                type="submit"
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg cursor-pointer"
              >
                Simpan Catatan
              </button>
            </form>
          )}

          {notes.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8 border border-dashed border-slate-200 rounded-xl">
              Belum ada catatan revisi dosen. Klik tombol <strong>+ Catatan</strong> untuk menambahkan.
            </p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs"
                >
                  {editingNoteId === note.id ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editNoteLecturer}
                        onChange={(e) => setEditNoteLecturer(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                      />
                      <select
                        value={editNoteRole}
                        onChange={(e) => setEditNoteRole(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                      <select
                        value={editNoteChapterId}
                        onChange={(e) => handleChangeEditChapter(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                      >
                        {milestones.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.title} — {m.subtitle}
                          </option>
                        ))}
                      </select>
                      <select
                        value={editNotePoint}
                        onChange={(e) => setEditNotePoint(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                      >
                        {(editNoteChapterObj?.subTasks || []).map((t) => (
                          <option key={t.id} value={t.title}>
                            {t.title}
                          </option>
                        ))}
                        <option value="Umum / Seluruh Bab">Umum / Seluruh Bab</option>
                      </select>
                      <textarea
                        rows={3}
                        value={editNoteDetail}
                        onChange={(e) => setEditNoteDetail(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingNoteId(null)}
                          className="px-2.5 py-1 bg-slate-200 rounded-md font-semibold cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEditNote(note.id)}
                          className="px-2.5 py-1 bg-emerald-600 text-white rounded-md font-semibold cursor-pointer"
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900">{note.lecturer}</p>
                          <p className="text-[10px] text-slate-500">
                            {note.role} • {note.date}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEditNote(note)}
                            className="p-1 text-slate-400 hover:text-blue-600 cursor-pointer"
                            title="Edit catatan"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteNote(note.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Hapus catatan"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[10px] font-bold">
                          {note.chapterLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-[10px] font-semibold">
                          Poin: {note.point}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-700 leading-relaxed">{note.detail}</p>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
