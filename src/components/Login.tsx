import { FormEvent, useState } from "react";
import { ArrowLeft, Check, ChevronRight, Eye, EyeOff, Sparkles, X } from "lucide-react";
import { Brand } from "./Common";

export function Login({
  onLogin,
  onBackToPublic,
  businessName,
  logo,
  validEmail,
  rememberedEmail,
}: {
  onLogin: (email: string, remember: boolean) => void;
  onBackToPublic?: () => void;
  businessName: string;
  logo?: string;
  validEmail: string;
  rememberedEmail: string;
}) {
  const [email, setEmail] = useState(rememberedEmail || "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(Boolean(rememberedEmail));
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState(rememberedEmail || "");
  const [resetSent, setResetSent] = useState(false);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const normalized = email.trim().toLowerCase();
    const allowedEmails = new Set([validEmail.trim().toLowerCase(), "admin@amanda.id"]);
    if (allowedEmails.has(normalized) && password === "admin123") {
      onLogin(normalized, remember);
    } else {
      setError("Email atau password tidak sesuai. Silakan coba kembali.");
    }
  }

  function handleResetSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
  }

  return (
    <main className="min-h-screen bg-[#f9f5f1] p-3 sm:p-5">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-[1500px] overflow-hidden rounded-[30px] bg-white shadow-[0_24px_80px_rgba(65,45,48,.12)] sm:min-h-[calc(100vh-40px)] lg:grid-cols-[1.08fr_.92fr]">
        <section className="login-visual relative hidden overflow-hidden p-12 lg:flex lg:flex-col lg:justify-between">
          <img
            src="/assets/amanda-studio.jpg"
            alt="Amanda beauty studio"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#3a292d]/15 via-transparent to-[#312326]/80" />
          <div className="relative z-10">
            <Brand light businessName={businessName} logo={logo} />
          </div>
          <div className="relative z-10 max-w-xl text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs backdrop-blur-md">
              <Sparkles size={14} /> Beauty business, beautifully managed
            </span>
            <h1 className="mt-6 font-serif text-5xl leading-[1.08] xl:text-6xl">
              Kelola setiap karya, dengan lebih indah.
            </h1>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/72">
              Satu ruang untuk dokumentasi karya, koleksi attire, dan performa bisnis Anda.
            </p>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-12 sm:px-12 xl:px-20">
          <div className="w-full max-w-[430px]">
            <div className="mb-12 lg:hidden">
              <Brand businessName={businessName} logo={logo} />
            </div>
            <div className="mb-10">
              {onBackToPublic && (
                <div className="mb-6">
                  <button
                    type="button"
                    onClick={onBackToPublic}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9d6266] transition hover:text-[#7c494e]"
                  >
                    <ArrowLeft size={14} /> Kembali ke Galeri Publik
                  </button>
                </div>
              )}
              <span className="eyebrow block">Admin portal</span>
              <h2 className="mt-4 font-serif text-4xl text-[#2f292b] sm:text-5xl">Welcome Back</h2>
              <p className="mt-3 text-sm text-[#82787a]">
                Manage your beauty business in one place.
              </p>
            </div>
            <form onSubmit={submit} className="space-y-5">
              <label className="field-label">
                Email address
                <input
                  name="email"
                  type="email"
                  value={email}
                  placeholder="admin@amanda.id"
                  className="field mt-2"
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                />
              </label>
              <label className="field-label">
                Password
                <div className="relative mt-2">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    placeholder="Masukkan password"
                    className="field pr-12"
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Tampilkan password"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9e9293]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>
              {error && (
                <div className="rounded-xl bg-[#fff0ef] px-4 py-3 text-xs font-medium text-[#b94d52]">
                  {error}
                </div>
              )}
              <div className="flex items-center justify-between text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-[#746a6c]">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="accent-[#a8676c]"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email || validEmail);
                    setResetSent(false);
                    setForgotOpen(true);
                  }}
                  className="font-semibold text-[#9d6266] hover:text-[#7c494e]"
                >
                  Forgot password?
                </button>
              </div>
              <button type="submit" className="primary-btn h-13 w-full justify-center">
                Login to Dashboard <ChevronRight size={17} />
              </button>
            </form>
            <div className="mt-7 flex items-center justify-between gap-3 rounded-2xl border border-[#eee4df] bg-[#fcfaf8] p-4 text-xs leading-5 text-[#8a7d7f]">
              <div>
                <span className="font-semibold text-[#594d50]">Demo access</span>
                <br />
                {validEmail} · admin123
              </div>
              <button
                type="button"
                onClick={() => {
                  setEmail(validEmail);
                  setPassword("admin123");
                  setError("");
                }}
                className="rounded-lg border border-[#e5d8d2] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#92585d] transition hover:bg-[#f8f0ed]"
              >
                Isi Otomatis
              </button>
            </div>
            <p className="mt-10 text-center text-[11px] text-[#aaa0a1]">
              © 2025 {businessName}. All rights reserved.
            </p>
          </div>
        </section>
      </div>

      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2224]/50 p-4 backdrop-blur-sm"
          onClick={() => setForgotOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#eee5e1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="eyebrow">Bantuan Akses</span>
                <h3 className="mt-2 font-serif text-2xl text-[#332b2d]">Reset Password</h3>
              </div>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setForgotOpen(false)}
                className="icon-btn h-9 w-9"
              >
                <X size={16} />
              </button>
            </div>

            {resetSent ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3 rounded-xl bg-[#eef6f0] p-4 text-xs leading-5 text-[#466b56]">
                  <Check size={17} className="mt-0.5 shrink-0" />
                  <div>
                    Tautan pemulihan untuk <strong>{resetEmail}</strong> telah disiapkan. Untuk
                    akses demo lokal, silakan gunakan password{" "}
                    <code className="rounded bg-white px-1.5 py-0.5 font-semibold">admin123</code>.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(resetEmail);
                    setPassword("admin123");
                    setForgotOpen(false);
                    setError("");
                  }}
                  className="primary-btn w-full justify-center"
                >
                  Gunakan Kredensial Demo
                </button>
              </div>
            ) : (
              <form onSubmit={handleResetSubmit} className="mt-4 space-y-4">
                <p className="text-xs leading-5 text-[#867b7d]">
                  Masukkan email admin Anda untuk menerima instruksi pemulihan kata sandi.
                </p>
                <label className="field-label">
                  Email terdaftar
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="admin@amanda.id"
                    className="field mt-2"
                  />
                </label>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setForgotOpen(false)} className="filter-btn">
                    Batal
                  </button>
                  <button type="submit" className="primary-btn">
                    Kirim Instruksi
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
