'use client';

import { useState, useEffect } from 'react';
import { Sparkles, CheckCircle2, Clock, AlertCircle, Trash2 } from 'lucide-react';
import { ExtractedItem } from '@/lib/regexParser';

export default function FactCheckPage() {
  const [draftText, setDraftText] = useState('');
  const [items, setItems] = useState<ExtractedItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Sinkronkan ringkasan verifikasi ke Dashboard utama (trackripsi_citations)
  useEffect(() => {
    const summary = items.map((item) => ({
      id: item.id,
      verified:
        item.checks.validasiFakta &&
        item.checks.cekIntegritas &&
        item.checks.ujiKritis,
    }));
    localStorage.setItem('trackripsi_citations', JSON.stringify(summary));
  }, [items]);

  const handleAnalyze = async () => {
    if (!draftText.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/parse-claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: draftText }),
      });
      const data = await res.json();
      setItems(data.extractedItems || []);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setDraftText('');
    setItems([]);
  };

  const toggleCheck = (id: string, field: keyof ExtractedItem['checks']) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, checks: { ...item.checks, [field]: !item.checks[field] } }
          : item
      )
    );
  };

  const getStatus = (checks: ExtractedItem['checks']) => {
    const count = [
      checks.validasiFakta,
      checks.cekIntegritas,
      checks.ujiKritis,
    ].filter(Boolean).length;
    if (count === 3) {
      return {
        label: 'Verified Valid',
        color: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        icon: CheckCircle2,
      };
    }
    if (count > 0) {
      return {
        label: 'In Progress',
        color: 'bg-amber-50 text-amber-700 border border-amber-200',
        icon: Clock,
      };
    }
    return {
      label: 'Needs Revision',
      color: 'bg-rose-50 text-rose-700 border border-rose-200',
      icon: AlertCircle,
    };
  };

  const allVerified =
    items.length > 0 &&
    items.every(
      (i) =>
        i.checks.validasiFakta &&
        i.checks.cekIntegritas &&
        i.checks.ujiKritis
    );

  return (
    <div className="space-y-6 text-slate-900">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Verifikasi &amp; Validasi Klaim Ilmiah
          </h1>
          <p className="text-sm text-slate-500">
            Tempelkan draf luaran GenAI untuk mengekstraksi klaim angka statistik
            dan sitasi secara otomatis menggunakan RegEx.
          </p>
        </div>
        {allVerified && (
          <span className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg shadow-sm">
            ✔ Semua Klaim Tervalidasi — Milestone Siap Dibuka!
          </span>
        )}
      </div>

      {/* Form Input Teks Luaran LLM */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <label className="block text-xs font-bold text-slate-700 mb-2">
          Tempelkan (Paste) Draf Paragraf Luaran GenAI:
        </label>
        <textarea
          rows={4}
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          className="w-full p-3.5 text-xs text-slate-900 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
          placeholder="Tempelkan teks draf luaran ChatGPT/Gemini/Claude di sini..."
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading || !draftText.trim()}
            className="px-5 py-2.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50 cursor-pointer transition"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Memindai Pola RegEx...' : 'Analisis & Ekstrak Klaim (RegEx)'}
          </button>

          {(draftText || items.length > 0) && (
            <button
              type="button"
              onClick={handleClear}
              className="px-4 py-2.5 bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold rounded-lg hover:bg-slate-200 flex items-center gap-1.5 cursor-pointer transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Bersihkan
            </button>
          )}
        </div>
      </div>

      {/* Tabel Hasil Ekstraksi & Checklist */}
      {items.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                <th className="p-4">Klaim / Sitasi Terdeteksi</th>
                <th className="p-4">List Tinjauan Evaluasi (Checklist)</th>
                <th className="p-4">Status Verifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {items.map((item) => {
                const status = getStatus(item.checks);
                const StatusIcon = status.icon;
                return (
                  <tr key={item.id}>
                    <td className="p-4 align-top max-w-xs">
                      <span className="inline-block px-2 py-0.5 text-[10px] font-bold bg-blue-50 text-blue-600 rounded mb-1">
                        {item.type}
                      </span>
                      <p className="font-bold text-slate-900 mb-1">{item.value}</p>
                      <p className="text-[11px] text-slate-500 italic">
                        &ldquo;{item.sentenceContext}&rdquo;
                      </p>
                    </td>
                    <td className="p-4 space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.checks.validasiFakta}
                          onChange={() => toggleCheck(item.id, 'validasiFakta')}
                          className="accent-blue-600"
                        />
                        <span>Validasi kebenaran fakta / sumber primer</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.checks.cekIntegritas}
                          onChange={() => toggleCheck(item.id, 'cekIntegritas')}
                          className="accent-blue-600"
                        />
                        <span>Cek integritas &amp; parafrase mandiri</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.checks.ujiKritis}
                          onChange={() => toggleCheck(item.id, 'ujiKritis')}
                          className="accent-blue-600"
                        />
                        <span>Uji kritis &amp; kesesuaian konteks bab</span>
                      </label>
                    </td>
                    <td className="p-4 align-top">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold ${status.color}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5" />
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
