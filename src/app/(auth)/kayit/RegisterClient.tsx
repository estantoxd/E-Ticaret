"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { User, Mail, Lock, ShieldAlert, ArrowRight, LogIn } from "lucide-react";

export default function RegisterClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const callbackUrl = searchParams.get("callbackUrl") || "/";

  useEffect(() => {
    if (status === "authenticated") {
      router.push(callbackUrl);
    }
  }, [status, callbackUrl, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.error || "Kayıt sırasında bir hata oluştu.");
      } else {
        setSuccess(true);
        setTimeout(() => {
          router.push(`/giris?callbackUrl=${encodeURIComponent(callbackUrl)}`);
        }, 2000);
      }
    } catch {
      setError("Bağlantı hatası oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50/50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 rounded-3xl border border-zinc-100 bg-white p-8 shadow-xl">
        
        <div className="text-center">
          <Link href="/" className="inline-flex items-center">
            <span className="text-2xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
              NOVA
            </span>
            <span className="text-2xl font-light tracking-tight text-zinc-950 ml-1">
              Shop
            </span>
          </Link>
          <h2 className="mt-6 text-2xl font-extrabold tracking-tight text-zinc-900">
            Yeni Hesap Oluşturun
          </h2>
          <p className="mt-1.5 text-sm text-zinc-500">
            Fırsatları kaçırmamak için hemen kaydolun
          </p>
        </div>

        {success && (
          <div className="rounded-xl bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 border border-emerald-100 text-center">
            Hesabınız başarıyla oluşturuldu! Giriş sayfasına yönlendiriliyorsunuz...
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-xs font-semibold text-red-800 flex items-start gap-2.5 border border-red-100">
            <ShieldAlert className="h-5 w-5 text-red-500 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!success && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Ad Soyad
              </label>
              <div className="relative mt-2">
                <input
                  type="text"
                  required
                  placeholder="Ahmet Yılmaz"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 pl-10 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                E-Posta Adresi
              </label>
              <div className="relative mt-2">
                <input
                  type="email"
                  required
                  placeholder="ornek@eticaret.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 pl-10 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Şifre
              </label>
              <div className="relative mt-2">
                <input
                  type="password"
                  required
                  placeholder="En az 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 pl-10 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-center text-sm font-bold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 disabled:bg-indigo-400 active:scale-98 transition-all"
            >
              {loading ? "Kaydediliyor..." : "Kaydol"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        <div className="border-t border-zinc-100 pt-6 text-center">
          <p className="text-sm text-zinc-500">
            Zaten hesabınız var mı?{" "}
            <Link
              href={`/giris?callbackUrl=${encodeURIComponent(callbackUrl)}`}
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              Giriş Yapın
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
