import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { Camera, Check, RotateCcw, Upload } from "lucide-react";
import { DEFAULT_AVATAR_URL, DEFAULT_LOGO_URL } from "../data/seed";
import { BusinessSettings } from "../types";

export function SettingsPage({
  settings,
  onSave,
  onResetDemo,
  notify,
}: {
  settings: BusinessSettings;
  onSave: (next: BusinessSettings) => void;
  onResetDemo: () => void;
  notify: (s: string) => void;
}) {
  const [form, setForm] = useState<BusinessSettings>({
    ...settings,
    avatar: settings.avatar || DEFAULT_AVATAR_URL,
    logo: settings.logo || DEFAULT_LOGO_URL,
  });
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setForm({
      ...settings,
      avatar: settings.avatar || DEFAULT_AVATAR_URL,
      logo: settings.logo || DEFAULT_LOGO_URL,
    });
  }, [settings]);

  function handleImageUpload(e: ChangeEvent<HTMLInputElement>, field: "avatar" | "logo") {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      notify("Ukuran gambar maksimal 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, [field]: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.businessName.trim() || !form.adminName.trim() || !form.email.trim()) {
      notify("Nama bisnis, nama admin, dan email tidak boleh kosong");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      notify("Format email tidak valid");
      return;
    }
    onSave({
      businessName: form.businessName.trim(),
      adminName: form.adminName.trim(),
      email: form.email.trim(),
      whatsapp: form.whatsapp.trim(),
      address: form.address.trim(),
      avatar: form.avatar?.trim() || DEFAULT_AVATAR_URL,
      logo: form.logo?.trim() || DEFAULT_LOGO_URL,
    });
    notify("Perubahan pengaturan berhasil disimpan");
  }

  return (
    <div className="page-wrap max-w-4xl">
      <span className="eyebrow">Workspace</span>
      <h2 className="page-title">Pengaturan</h2>
      <p className="page-subtitle">Kelola profil bisnis dan preferensi aplikasi.</p>

      <form onSubmit={handleSubmit} className="soft-card mt-7 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#eee6e2] pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#eee5e0] bg-[#f3e4df]">
              <img
                src={form.logo || DEFAULT_LOGO_URL}
                alt={form.businessName || "Logo Bisnis"}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <h3 className="font-serif text-2xl text-[#403739]">
                {form.businessName || "Amanda Makeup & Attire"}
              </h3>
              <p className="mt-1 text-xs text-[#958a8c]">Profil dan identitas bisnis</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="filter-btn cursor-pointer">
              <Upload size={14} /> Ganti Logo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, "logo")}
                className="hidden"
              />
            </label>
            {form.logo && form.logo !== DEFAULT_LOGO_URL && (
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, logo: DEFAULT_LOGO_URL }))}
                className="text-btn px-2"
              >
                Reset Logo
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#eee6e2] bg-[#fcfaf8] p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[#ead8cf] ring-2 ring-white">
              <img
                src={form.avatar || DEFAULT_AVATAR_URL}
                alt={form.adminName || "Admin"}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#403739]">Foto Profil Admin</p>
              <p className="mt-0.5 text-[11px] text-[#8e8284]">
                Ditampilkan pada header workspace administrator.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="filter-btn cursor-pointer">
              <Camera size={14} /> Ganti Foto Profil
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, "avatar")}
                className="hidden"
              />
            </label>
            {form.avatar && form.avatar !== DEFAULT_AVATAR_URL && (
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, avatar: DEFAULT_AVATAR_URL }))}
                className="text-btn px-2"
              >
                Reset Foto
              </button>
            )}
          </div>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <label className="field-label">
            Nama Bisnis
            <input
              required
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="field mt-2"
            />
          </label>
          <label className="field-label">
            Nama Admin
            <input
              required
              value={form.adminName}
              onChange={(e) => setForm({ ...form, adminName: e.target.value })}
              className="field mt-2"
            />
          </label>
          <label className="field-label">
            Email
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="field mt-2"
            />
          </label>
          <label className="field-label">
            Nomor WhatsApp
            <input
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="field mt-2"
            />
          </label>
          <label className="field-label sm:col-span-2">
            URL Foto Profil (opsional)
            <input
              type="text"
              value={form.avatar ?? ""}
              onChange={(e) => setForm({ ...form, avatar: e.target.value })}
              placeholder="https://..."
              className="field mt-2"
            />
          </label>
          <label className="field-label sm:col-span-2">
            Alamat Studio
            <textarea
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="field mt-2 min-h-24 resize-none"
            />
          </label>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <button type="submit" className="primary-btn">
            <Check size={16} /> Simpan Perubahan
          </button>

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="filter-btn text-[#9a595f]"
          >
            <RotateCcw size={14} /> Kosongkan Semua Data
          </button>
        </div>
      </form>

      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2224]/50 p-4 backdrop-blur-sm"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#eee5e1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-xl text-[#332b2d]">Hapus Semua Data?</h3>
            <p className="mt-2 text-xs leading-5 text-[#7f7476]">
              Semua data portofolio makeup, koleksi attire, transaksi keuangan, dan notifikasi akan
              dihapus sehingga Anda dapat mengisi ulang data dari awal.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmReset(false)} className="filter-btn">
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setConfirmReset(false);
                  notify("Semua data berhasil dikosongkan");
                }}
                className="primary-btn bg-[#b94d52] hover:bg-[#9c3e43]"
              >
                Hapus Semua Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
