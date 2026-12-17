import { useEffect, useState } from "react";
import { CheckCircle2, Edit3, Eye, MoreHorizontal, Trash2, X } from "lucide-react";
import { Transaction } from "../types";
import { formatRupiah } from "../utils/format";

export function TransactionTable({
  items,
  compact = false,
  onEdit,
  onDelete,
  onToggleStatus,
}: {
  items: Transaction[];
  compact?: boolean;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
}) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [detailTx, setDetailTx] = useState<Transaction | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Transaction | null>(null);

  useEffect(() => {
    function closeAll() {
      setOpenMenuId(null);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMenuId(null);
        setDetailTx(null);
        setConfirmDelete(null);
      }
    }
    window.addEventListener("click", closeAll);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("click", closeAll);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  const displayed = compact ? items.slice(0, 5) : items;

  return (
    <>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID Transaksi</th>
              <th>Pelanggan / Vendor</th>
              <th>Detail</th>
              <th>Tanggal</th>
              <th>Jumlah</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {displayed.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-xs text-[#9b8f91]">
                  Belum ada transaksi yang sesuai filter ini.
                </td>
              </tr>
            ) : (
              displayed.map((t) => (
                <tr key={t.id}>
                  <td className="font-medium text-[#675b5e]">{t.id}</td>
                  <td>
                    <span className="font-semibold text-[#4b4144]">{t.name}</span>
                  </td>
                  <td>{t.service}</td>
                  <td>{t.date}</td>
                  <td
                    className={`font-semibold ${
                      t.kind === "out" ? "text-[#b55e63]" : "text-[#547e69]"
                    }`}
                  >
                    {t.kind === "out" ? "−" : "+"}
                    {formatRupiah(t.amount)}
                  </td>
                  <td>
                    <span
                      className={`table-status ${
                        t.status === "Lunas" || t.status === "Selesai"
                          ? "table-status-paid"
                          : "table-status-dp"
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="relative text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      aria-label={`Aksi transaksi ${t.id}`}
                      onClick={() => setOpenMenuId(openMenuId === t.id ? null : t.id)}
                      className="rounded-lg p-1.5 text-[#8f8385] hover:bg-[#f4ece8] hover:text-[#4b4144]"
                    >
                      <MoreHorizontal size={17} />
                    </button>
                    {openMenuId === t.id && (
                      <div className="absolute right-6 top-11 z-30 w-44 rounded-xl border border-[#eee5e0] bg-white p-1.5 text-left shadow-xl">
                        <button
                          type="button"
                          onClick={() => {
                            setDetailTx(t);
                            setOpenMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-[#54494c] hover:bg-[#faf4f1]"
                        >
                          <Eye size={14} /> Lihat Detail
                        </button>
                        {t.kind === "in" && (
                          <button
                            type="button"
                            onClick={() => {
                              onToggleStatus(t.id);
                              setOpenMenuId(null);
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-[#54494c] hover:bg-[#faf4f1]"
                          >
                            <CheckCircle2 size={14} />
                            {t.status === "DP" ? "Tandai Lunas" : "Ubah ke DP"}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onEdit(t);
                            setOpenMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-[#54494c] hover:bg-[#faf4f1]"
                        >
                          <Edit3 size={14} /> Edit Transaksi
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDelete(t);
                            setOpenMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-[#b55258] hover:bg-[#fdf2f2]"
                        >
                          <Trash2 size={14} /> Hapus
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {detailTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2224]/50 p-4 backdrop-blur-sm"
          onClick={() => setDetailTx(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#eee5e1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="eyebrow">Detail Transaksi</span>
                <h3 className="mt-1.5 font-serif text-2xl text-[#332b2d]">{detailTx.id}</h3>
              </div>
              <button
                type="button"
                aria-label="Tutup detail"
                onClick={() => setDetailTx(null)}
                className="icon-btn h-9 w-9"
              >
                <X size={16} />
              </button>
            </div>
            <dl className="mt-5 space-y-3 rounded-2xl bg-[#faf7f5] p-4 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#8e8284]">Pelanggan / Vendor</dt>
                <dd className="font-semibold text-[#413739]">{detailTx.name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#8e8284]">Detail Layanan</dt>
                <dd className="font-medium text-[#413739]">{detailTx.service}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#8e8284]">Kategori</dt>
                <dd className="capitalize text-[#413739]">
                  {detailTx.kind === "in" ? "Pemasukan" : "Pengeluaran"} · {detailTx.category}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#8e8284]">Tanggal</dt>
                <dd className="text-[#413739]">{detailTx.date}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#8e8284]">Nominal</dt>
                <dd
                  className={`font-bold ${
                    detailTx.kind === "out" ? "text-[#b55e63]" : "text-[#547e69]"
                  }`}
                >
                  {detailTx.kind === "out" ? "−" : "+"}
                  {formatRupiah(detailTx.amount)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#8e8284]">Status</dt>
                <dd className="font-semibold text-[#413739]">{detailTx.status}</dd>
              </div>
            </dl>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = detailTx;
                  setDetailTx(null);
                  onEdit(target);
                }}
                className="filter-btn"
              >
                <Edit3 size={14} /> Edit
              </button>
              <button type="button" onClick={() => setDetailTx(null)} className="primary-btn">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2224]/50 p-4 backdrop-blur-sm"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#eee5e1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-xl text-[#332b2d]">Hapus Transaksi?</h3>
            <p className="mt-2 text-xs leading-5 text-[#7f7476]">
              Hapus transaksi <strong>{confirmDelete.id}</strong> ({confirmDelete.name}) senilai{" "}
              <strong>{formatRupiah(confirmDelete.amount)}</strong>?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmDelete(null)} className="filter-btn">
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(confirmDelete.id);
                  setConfirmDelete(null);
                }}
                className="primary-btn bg-[#b94d52] hover:bg-[#9c3e43]"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
