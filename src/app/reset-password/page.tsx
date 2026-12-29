'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  GraduationCap,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
} from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword.length < 6) {
      setErrorMsg('Password baru minimal 6 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setErrorMsg(
          error.message ||
            'Gagal memperbarui password. Pastikan kamu membuka halaman ini dari tautan email reset password.'
        );
        setIsLoading(false);
        return;
      }

      setIsSuccess(true);
      setTimeout(() => {
        router.push('/');
      }, 2500);
    } catch {
      setErrorMsg('Terjadi kesalahan saat memperbarui password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-6 text-black">
      <div className="w-full max-w-md bg-blue-100 p-4 rounded-3xl border border-blue-300 shadow-sm">
        <div className="bg-white p-7 rounded-2xl border border-slate-400 shadow-md space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 text-white p-2 rounded-lg shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl text-black tracking-tight">
              Trackripsi
            </span>
          </div>

          {isSuccess ? (
            <div className="bg-emerald-100 border border-emerald-300 rounded-2xl p-5 text-center space-y-3">
              <div className="w-11 h-11 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h1 className="text-lg font-extrabold text-black">
                Password Berhasil Diubah!
              </h1>
              <p className="text-xs font-medium text-black leading-relaxed">
                Password baru kamu sudah tersimpan. Mengalihkan kembali ke
                halaman login...
              </p>
              <Link
                href="/"
                className="inline-block w-full py-2.5 bg-black text-white text-xs font-extrabold rounded-xl hover:bg-slate-800 transition"
              >
                Masuk Sekarang
              </Link>
            </div>
          ) : (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-3">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h1 className="text-xl font-extrabold text-black">
                  Buat Password Baru
                </h1>
                <p className="text-xs font-semibold text-black mt-0.5 leading-relaxed">
                  Masukkan password baru untuk akun Trackripsi kamu.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-100 border border-rose-300 text-black text-xs font-bold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-black mb-1">
                  Password Baru
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-3.5 py-2.5 text-sm font-medium text-black bg-white border border-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-black mb-1">
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password baru"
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
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>Simpan Password Baru</span>
                )}
              </button>

              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-black hover:text-blue-700 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Kembali ke Halaman Login
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
