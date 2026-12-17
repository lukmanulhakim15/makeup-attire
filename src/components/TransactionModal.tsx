import { FormEvent, useEffect, useState } from "react";
import { X } from "lucide-react";
import {
  FinanceTab,
  Transaction,
  TransactionCategory,
  TransactionKind,
  TransactionStatus,
} from "../types";
import { formatDisplayDate, getTodayIsoDate } from "../utils/format";

export function TransactionModal({
  open,
  editing,
  defaultTab,
  onClose,
  onSave,
}: {
  open: boolean;
  editing: Transaction | null;
  defaultTab?: FinanceTab;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, "id"> & { id?: string }) => void;
}) {
  const [name, setName] = useState("");
  const [service, setService] = useState("");
  const [kind, setKind] = useState<TransactionKind>("in");
  const [category, setCategory] = useState<TransactionCategory>("makeup");
  const [isoDate, setIsoDate] = useState(() => getTodayIsoDate());
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<TransactionStatus>("Lunas");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (editing) {
      setName(editing.name);
      setService(editing.service);
      setKind(editing.kind);
      setCategory(editing.category);
      setIsoDate(editing.isoDate);
      setAmount(String(editing.amount));
      setStatus(editing.status);
    } else {
      const initialKind: TransactionKind = defaultTab?.startsWith("Pengeluaran") ? "out" : "in";
      const initialCategory: TransactionCategory = defaultTab?.endsWith("Attire")
        ? "attire"
        : "makeup";
      setName("");
      setService("");
      setKind(initialKind);
      setCategory(initialCategory);
      setIsoDate(getTodayIsoDate());
      setAmount("");
      setStatus(initialKind === "out" ? "Selesai" : "Lunas");
    }
  }, [open, editing, defaultTab]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function handleKindChange(nextKind: TransactionKind) {
    setKind(nextKind);
    setStatus(nextKind === "out" ? "Selesai" : "Lunas");
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const numericAmount = Number(amount.replace(/\D/g, ""));
    if (!name.trim() || !service.trim()) {
      setError("Nama pelanggan/vendor dan detail layanan wajib diisi.");
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      setError("Nominal transaksi harus lebih besar dari Rp0.");
      return;
    }

    onSave({
      id: editing?.id,
      name: name.trim(),
      service: service.trim(),
      kind,
      category,
      isoDate,
      date: formatDisplayDate(isoDate),
      amount: numericAmount,
      status,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2224]/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#eee5e1] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <span className="eyebrow">Cashflow entry</span>
            <h3 className="mt-1.5 font-serif text-2xl text-[#332b2d]">
              {editing ? "Edit Transaksi" : "Tambah Transaksi"}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Tutup modal"
            onClick={onClose}
            className="icon-btn h-9 w-9"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleKindChange("in")}
              className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                kind === "in"
                  ? "border-[#547e69] bg-[#eef5f0] text-[#456b58]"
                  : "border-[#e9dfdb] bg-white text-[#8a7f81]"
              }`}
            >
              + Pemasukan
            </button>
            <button
              type="button"
              onClick={() => handleKindChange("out")}
              className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                kind === "out"
                  ? "border-[#b55e63] bg-[#fdf1f1] text-[#a54c51]"
                  : "border-[#e9dfdb] bg-white text-[#8a7f81]"
              }`}
            >
              − Pengeluaran
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field-label">
              Kategori Layanan
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                className="field mt-1.5"
              >
                <option value="makeup">Makeup</option>
                <option value="attire">Attire</option>
              </select>
            </label>
            <label className="field-label">
              Tanggal
              <input
                type="date"
                required
                value={isoDate}
                onChange={(e) => setIsoDate(e.target.value)}
                className="field mt-1.5"
              />
            </label>
          </div>

          <label className="field-label">
            {kind === "in" ? "Nama Pelanggan" : "Nama Vendor / Toko"}
            <input
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder={kind === "in" ? "Contoh: Amanda Larasati" : "Contoh: Beauty Supply"}
              className="field mt-1.5"
            />
          </label>

          <label className="field-label">
            Detail Layanan / Keterangan
            <input
              required
              value={service}
              onChange={(e) => {
                setService(e.target.value);
                setError("");
              }}
              placeholder={
                kind === "in"
                  ? "Contoh: Bridal Makeup / Sewa Kebaya Svarna"
                  : "Contoh: Restock kosmetik / Perawatan busana"
              }
              className="field mt-1.5"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field-label">
              Jumlah (Rp)
              <input
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                required
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError("");
                }}
                placeholder="1500000"
                className="field mt-1.5"
              />
            </label>
            <label className="field-label">
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TransactionStatus)}
                className="field mt-1.5"
              >
                {kind === "in" ? (
                  <>
                    <option value="Lunas">Lunas</option>
                    <option value="DP">DP</option>
                  </>
                ) : (
                  <option value="Selesai">Selesai</option>
                )}
              </select>
            </label>
          </div>

          {error && (
            <div className="rounded-xl bg-[#fff0ef] px-4 py-2.5 text-xs font-medium text-[#b94d52]">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="filter-btn">
              Batal
            </button>
            <button type="submit" className="primary-btn">
              {editing ? "Simpan Perubahan" : "Simpan Transaksi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
