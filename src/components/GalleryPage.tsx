import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Grid2X2,
  List,
  MoreHorizontal,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  AttireCategory,
  AttireItem,
  AttireSize,
  AttireStatus,
  MakeupCategory,
  MakeupItem,
} from "../types";
import {
  formatDisplayDate,
  formatMonthLabel,
  formatRupiah,
  getMonthKey,
  getTodayIsoDate,
} from "../utils/format";

const MAKEUP_CATEGORIES: MakeupCategory[] = [
  "Bridal Makeup",
  "Engagement",
  "Graduation",
  "Party Makeup",
];

const ATTIRE_CATEGORIES: AttireCategory[] = [
  "Kebaya",
  "Evening Gown",
  "Bridal Gown",
  "Accessories",
];

const ATTIRE_SIZES: AttireSize[] = ["XS", "S", "M", "L", "XL", "All Size"];
const ATTIRE_STATUSES: AttireStatus[] = ["Available", "Booked", "Maintenance"];

export function GalleryPage({
  type,
  canManage = true,
  makeupItems,
  attireItems,
  onAddMakeup,
  onUpdateMakeup,
  onDeleteMakeup,
  onAddAttire,
  onUpdateAttire,
  onDeleteAttire,
  notify,
}: {
  type: "makeup" | "attire";
  canManage?: boolean;
  makeupItems: MakeupItem[];
  attireItems: AttireItem[];
  onAddMakeup: (item: Omit<MakeupItem, "id">) => void;
  onUpdateMakeup: (item: MakeupItem) => void;
  onDeleteMakeup: (id: string) => void;
  onAddAttire: (item: Omit<AttireItem, "id">) => void;
  onUpdateAttire: (item: AttireItem) => void;
  onDeleteAttire: (id: string) => void;
  notify: (s: string) => void;
}) {
  const isMakeup = type === "makeup";

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [secondaryFilter, setSecondaryFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  // Form fields
  const [name, setName] = useState("");
  const [makeupType, setMakeupType] = useState<MakeupCategory>("Bridal Makeup");
  const [isoDate, setIsoDate] = useState(() => getTodayIsoDate());
  const [code, setCode] = useState("");
  const [attireCategory, setAttireCategory] = useState<AttireCategory>("Kebaya");
  const [size, setSize] = useState<AttireSize>("M");
  const [price, setPrice] = useState("1500000");
  const [status, setStatus] = useState<AttireStatus>("Available");
  const [image, setImage] = useState("");
  const [notes, setNotes] = useState("");

  // Reset filters when switching between Makeup & Attire pages
  useEffect(() => {
    setSearch("");
    setCategoryFilter("ALL");
    setSecondaryFilter("ALL");
    setOpenMenuId(null);
    setLightboxIndex(null);
    setModalOpen(false);
  }, [type]);

  // Close menus/lightbox with Escape or outside click
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMenuId(null);
        setLightboxIndex(null);
        setModalOpen(false);
        setDeleteTarget(null);
      }
    }
    function handleClick() {
      setOpenMenuId(null);
    }
    window.addEventListener("keydown", handleKey);
    window.addEventListener("click", handleClick);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("click", handleClick);
    };
  }, []);

  const makeupMonths = useMemo(() => {
    const keys = Array.from(new Set(makeupItems.map((m) => getMonthKey(m.isoDate))));
    return keys.sort((a, b) => b.localeCompare(a));
  }, [makeupItems]);

  const filteredMakeup = useMemo(() => {
    const q = search.trim().toLowerCase();
    return makeupItems.filter((item) => {
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        (item.notes?.toLowerCase().includes(q) ?? false);
      const matchCat = categoryFilter === "ALL" || item.type === categoryFilter;
      const matchMonth = secondaryFilter === "ALL" || getMonthKey(item.isoDate) === secondaryFilter;
      return matchSearch && matchCat && matchMonth;
    });
  }, [makeupItems, search, categoryFilter, secondaryFilter]);

  const filteredAttire = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attireItems.filter((item) => {
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.notes?.toLowerCase().includes(q) ?? false);
      const matchCat = categoryFilter === "ALL" || item.category === categoryFilter;
      const matchStatus = secondaryFilter === "ALL" || item.status === secondaryFilter;
      return matchSearch && matchCat && matchStatus;
    });
  }, [attireItems, search, categoryFilter, secondaryFilter]);

  const activeList = isMakeup ? filteredMakeup : filteredAttire;

  function openCreateModal() {
    setEditingId(null);
    setName("");
    setMakeupType("Bridal Makeup");
    setIsoDate(getTodayIsoDate());
    const nextNum = attireItems.length + 1;
    setCode(`AT-${String(nextNum).padStart(3, "0")}`);
    setAttireCategory("Kebaya");
    setSize("M");
    setPrice("");
    setStatus("Available");
    setImage("");
    setNotes("");
    setModalOpen(true);
  }

  function openEditMakeup(item: MakeupItem) {
    setEditingId(item.id);
    setName(item.name);
    setMakeupType(item.type);
    setIsoDate(item.isoDate);
    setImage(item.image);
    setNotes(item.notes ?? "");
    setModalOpen(true);
  }

  function openEditAttire(item: AttireItem) {
    setEditingId(item.id);
    setName(item.name);
    setCode(item.code);
    setAttireCategory(item.category);
    setSize(item.size);
    setPrice(String(item.price));
    setStatus(item.status);
    setImage(item.image);
    setNotes(item.notes ?? "");
    setModalOpen(true);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      notify("Ukuran foto maksimal 3MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) {
      notify(isMakeup ? "Nama pelanggan wajib diisi" : "Nama busana wajib diisi");
      return;
    }
    if (!image.trim()) {
      notify("Silakan pilih foto dari perangkat atau tempel URL foto");
      return;
    }

    if (isMakeup) {
      const payload = {
        name: name.trim(),
        type: makeupType,
        isoDate,
        date: formatDisplayDate(isoDate),
        image: image.trim(),
        notes: notes.trim(),
      };
      if (editingId) {
        onUpdateMakeup({ id: editingId, ...payload });
        notify("Data hasil makeup diperbarui");
      } else {
        onAddMakeup(payload);
        notify("Hasil makeup baru berhasil ditambahkan");
      }
    } else {
      const numericPrice = Math.max(0, Number(price.replace(/\D/g, "")) || 0);
      const payload = {
        name: name.trim(),
        code: code.trim().toUpperCase() || `AT-${Date.now().toString().slice(-3)}`,
        category: attireCategory,
        size,
        price: numericPrice,
        status,
        image: image.trim(),
        notes: notes.trim(),
      };
      if (editingId) {
        onUpdateAttire({ id: editingId, ...payload });
        notify("Koleksi attire diperbarui");
      } else {
        onAddAttire(payload);
        notify("Koleksi attire baru berhasil ditambahkan");
      }
    }

    setModalOpen(false);
  }

  const lightboxItem = lightboxIndex !== null ? activeList[lightboxIndex] : null;

  return (
    <div className="page-wrap">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="eyebrow">{isMakeup ? "Portfolio" : "Wardrobe library"}</span>
          <h2 className="page-title">{isMakeup ? "Hasil Makeup" : "Koleksi Attire"}</h2>
          <p className="page-subtitle">
            {isMakeup
              ? "Dokumentasi karya dan momen terbaik pelanggan Anda."
              : "Kelola koleksi busana dan status ketersediaannya."}
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={openCreateModal} className="primary-btn">
            <Upload size={17} /> {isMakeup ? "Upload Hasil" : "Tambah Koleksi"}
          </button>
        )}
      </div>

      <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-[#eee6e2] bg-white p-3 shadow-sm sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a69a9c]" size={17} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-full rounded-xl bg-[#faf8f6] pl-11 pr-4 text-xs outline-none placeholder:text-[#ada3a4]"
            placeholder={
              isMakeup
                ? "Cari nama pelanggan atau jenis makeup..."
                : "Cari nama atau kode attire..."
            }
          />
        </label>

        <div className="relative">
          <select
            aria-label={isMakeup ? "Filter jenis makeup" : "Filter kategori attire"}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="filter-btn h-11 w-full appearance-none pr-9 sm:w-auto"
          >
            <option value="ALL">{isMakeup ? "Semua Jenis" : "Semua Kategori"}</option>
            {(isMakeup ? MAKEUP_CATEGORIES : ATTIRE_CATEGORIES).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#776c6e]"
          />
        </div>

        <div className="relative">
          <CalendarDays
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#776c6e]"
          />
          <select
            aria-label={isMakeup ? "Filter bulan" : "Filter status attire"}
            value={secondaryFilter}
            onChange={(e) => setSecondaryFilter(e.target.value)}
            className="filter-btn h-11 w-full appearance-none pl-9 pr-9 sm:w-auto"
          >
            <option value="ALL">{isMakeup ? "Semua Tanggal" : "Semua Status"}</option>
            {isMakeup
              ? makeupMonths.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthLabel(m)}
                  </option>
                ))
              : ATTIRE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#776c6e]"
          />
        </div>

        <button
          type="button"
          onClick={() => setViewMode((v) => (v === "grid" ? "list" : "grid"))}
          aria-label={viewMode === "grid" ? "Ubah ke tampilan daftar" : "Ubah ke tampilan grid"}
          title={viewMode === "grid" ? "Tampilan Daftar" : "Tampilan Grid"}
          className="icon-btn h-11 w-11 shrink-0"
        >
          {viewMode === "grid" ? <List size={17} /> : <Grid2X2 size={17} />}
        </button>
      </div>

      {viewMode === "grid" ? (
        <div
          className={`mt-6 grid gap-5 ${
            isMakeup ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-4"
          }`}
        >
          {isMakeup
            ? filteredMakeup.map((item, idx) => (
                <article key={item.id} className="gallery-card group relative">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="relative block aspect-[4/3] w-full overflow-hidden"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]"
                    />
                    <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/88 text-[#574c4f] opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100">
                      <Eye size={16} />
                    </span>
                  </button>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-[#403739]">{item.name}</h3>
                        <p className="mt-1 text-[10px] text-[#9a8f91]">
                          {item.type} · {item.date}
                        </p>
                      </div>
                      {canManage && (
                        <div className="relative" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            aria-label={`Aksi untuk ${item.name}`}
                            onClick={() => setOpenMenuId(openMenuId === item.id ? null : item.id)}
                            className="rounded-lg p-1 text-[#a09697] hover:bg-[#f6efec] hover:text-[#574c4f]"
                          >
                            <MoreHorizontal size={18} />
                          </button>
                          {openMenuId === item.id && (
                            <div className="absolute right-0 bottom-8 z-20 w-40 rounded-xl border border-[#eee5e0] bg-white p-1.5 shadow-xl">
                              <button
                                type="button"
                                onClick={() => {
                                  setLightboxIndex(idx);
                                  setOpenMenuId(null);
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[#54494c] hover:bg-[#faf4f1]"
                              >
                                <Eye size={14} /> Lihat Foto
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  openEditMakeup(item);
                                  setOpenMenuId(null);
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[#54494c] hover:bg-[#faf4f1]"
                              >
                                <Edit3 size={14} /> Edit Data
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDeleteTarget({ id: item.id, name: item.name });
                                  setOpenMenuId(null);
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[#b55258] hover:bg-[#fdf2f2]"
                              >
                                <Trash2 size={14} /> Hapus
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))
            : filteredAttire.map((item, idx) => (
                <article key={item.id} className="gallery-card group relative">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="relative block aspect-[3/4] w-full overflow-hidden"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]"
                    />
                    <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/88 text-[#574c4f] opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100">
                      <Eye size={16} />
                    </span>
                    <span className={`status-pill status-${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                  </button>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-[#403739]">{item.name}</h3>
                        <p className="mt-1 text-[10px] text-[#9a8f91]">
                          {item.code} · {item.category}
                        </p>
                      </div>
                      {canManage && (
                        <div className="relative" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            aria-label={`Aksi untuk ${item.name}`}
                            onClick={() => setOpenMenuId(openMenuId === item.id ? null : item.id)}
                            className="rounded-lg p-1 text-[#a09697] hover:bg-[#f6efec] hover:text-[#574c4f]"
                          >
                            <MoreHorizontal size={18} />
                          </button>
                          {openMenuId === item.id && (
                            <div className="absolute right-0 bottom-8 z-20 w-44 rounded-xl border border-[#eee5e0] bg-white p-1.5 shadow-xl">
                              <button
                                type="button"
                                onClick={() => {
                                  openEditAttire(item);
                                  setOpenMenuId(null);
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[#54494c] hover:bg-[#faf4f1]"
                              >
                                <Edit3 size={14} /> Edit Koleksi
                              </button>
                              {ATTIRE_STATUSES.filter((s) => s !== item.status).map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => {
                                    onUpdateAttire({ ...item, status: st });
                                    notify(`${item.name} diubah ke ${st}`);
                                    setOpenMenuId(null);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[#54494c] hover:bg-[#faf4f1]"
                                >
                                  Tandai {st}
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={() => {
                                  setDeleteTarget({ id: item.id, name: item.name });
                                  setOpenMenuId(null);
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[#b55258] hover:bg-[#fdf2f2]"
                              >
                                <Trash2 size={14} /> Hapus
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#f0e9e5] pt-3">
                      <span className="text-[10px] text-[#968b8d]">Size {item.size}</span>
                      <span className="text-xs font-semibold text-[#9d6368]">
                        {formatRupiah(item.price)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
        </div>
      ) : (
        <div className="soft-card mt-6 divide-y divide-[#f1eae6] overflow-hidden">
          {isMakeup
            ? filteredMakeup.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 p-4 transition hover:bg-[#fdfaf9] sm:flex-row sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="h-20 w-28 shrink-0 overflow-hidden rounded-xl"
                  >
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-[#403739]">{item.name}</h3>
                    <p className="mt-1 text-xs text-[#8f8486]">
                      {item.type} · {item.date}
                    </p>
                    {item.notes && (
                      <p className="mt-1 truncate text-[11px] text-[#a39799]">{item.notes}</p>
                    )}
                  </div>
                  {canManage && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditMakeup(item)}
                        className="filter-btn"
                      >
                        <Edit3 size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id: item.id, name: item.name })}
                        className="icon-btn text-[#b55258]"
                        aria-label={`Hapus ${item.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
              ))
            : filteredAttire.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 p-4 transition hover:bg-[#fdfaf9] sm:flex-row sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-xl"
                  >
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[#403739]">{item.name}</h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          item.status === "Available"
                            ? "bg-[#ecf5ef] text-[#4f7d66]"
                            : item.status === "Booked"
                              ? "bg-[#f8e7e7] text-[#a45b60]"
                              : "bg-[#f7eedf] text-[#9a7544]"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#8f8486]">
                      {item.code} · {item.category} · Size {item.size}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#9d6368]">
                      {formatRupiah(item.price)}
                    </p>
                  </div>
                  {canManage && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditAttire(item)}
                        className="filter-btn"
                      >
                        <Edit3 size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id: item.id, name: item.name })}
                        className="icon-btn text-[#b55258]"
                        aria-label={`Hapus ${item.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
        </div>
      )}

      {activeList.length === 0 && (
        <div className="soft-card mt-8 p-10 text-center">
          <p className="text-sm text-[#928789]">
            {search || categoryFilter !== "ALL" || secondaryFilter !== "ALL"
              ? "Tidak ada data yang sesuai filter atau pencarian."
              : isMakeup
                ? canManage
                  ? "Belum ada hasil makeup. Klik 'Upload Hasil' untuk menambahkan data Anda."
                  : "Belum ada foto hasil makeup yang ditampilkan."
                : canManage
                  ? "Belum ada koleksi attire. Klik 'Tambah Koleksi' untuk menambahkan data Anda."
                  : "Belum ada koleksi attire yang ditampilkan."}
          </p>
          {(search || categoryFilter !== "ALL" || secondaryFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategoryFilter("ALL");
                setSecondaryFilter("ALL");
              }}
              className="text-btn mt-3"
            >
              Reset Filter
            </button>
          )}
        </div>
      )}

      {/* Lightbox */}
      {lightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#201a1c]/90 p-5"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            aria-label="Tutup preview"
            onClick={() => setLightboxIndex(null)}
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X size={24} />
          </button>

          {activeList.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Sebelumnya"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex - 1 + activeList.length) % activeList.length);
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                aria-label="Berikutnya"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % activeList.length);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}

          <div
            className="flex max-h-[90vh] max-w-[92vw] flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxItem.image}
              alt={lightboxItem.name}
              className="max-h-[75vh] rounded-2xl object-contain shadow-2xl"
            />
            <div className="mt-4 text-center text-white">
              <h4 className="font-serif text-2xl">{lightboxItem.name}</h4>
              <p className="mt-1 text-xs text-white/75">
                {"type" in lightboxItem
                  ? `${lightboxItem.type} · ${lightboxItem.date}`
                  : `${lightboxItem.code} · ${lightboxItem.category} · Size ${lightboxItem.size} · ${formatRupiah(lightboxItem.price)} (${lightboxItem.status})`}
              </p>
              {lightboxItem.notes && (
                <p className="mt-1.5 max-w-lg text-xs text-white/65">{lightboxItem.notes}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Upload / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2224]/50 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#eee5e1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="eyebrow">{isMakeup ? "Portfolio" : "Wardrobe"}</span>
                <h3 className="mt-1.5 font-serif text-2xl text-[#332b2d]">
                  {editingId
                    ? isMakeup
                      ? "Edit Hasil Makeup"
                      : "Edit Koleksi Attire"
                    : isMakeup
                      ? "Upload Hasil Makeup"
                      : "Tambah Koleksi Attire"}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup form"
                onClick={() => setModalOpen(false)}
                className="icon-btn h-9 w-9"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="flex items-center gap-4 rounded-2xl border border-[#eee6e2] bg-[#fcfaf8] p-3">
                {image.trim() ? (
                  <img
                    src={image}
                    alt="Preview"
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-[#dccbc5] bg-white text-[#b39d9f]">
                    <Camera size={20} />
                    <span className="mt-1 text-[9px] font-medium">Preview</span>
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-2">
                  <label className="filter-btn cursor-pointer">
                    <Upload size={14} /> Pilih Foto dari Perangkat
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="Atau tempel URL foto..."
                    className="field py-2 text-[11px]"
                  />
                </div>
              </div>

              {isMakeup ? (
                <>
                  <label className="field-label">
                    Nama Pelanggan
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Contoh: Clarissa Putri"
                      className="field mt-1.5"
                    />
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="field-label">
                      Jenis Makeup
                      <select
                        value={makeupType}
                        onChange={(e) => setMakeupType(e.target.value as MakeupCategory)}
                        className="field mt-1.5"
                      >
                        {MAKEUP_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field-label">
                      Tanggal Sesi
                      <input
                        type="date"
                        required
                        value={isoDate}
                        onChange={(e) => setIsoDate(e.target.value)}
                        className="field mt-1.5"
                      />
                    </label>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <label className="field-label sm:col-span-2">
                      Nama Busana
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Contoh: Kebaya Kartini"
                        className="field mt-1.5"
                      />
                    </label>
                    <label className="field-label">
                      Kode
                      <input
                        required
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="AT-020"
                        className="field mt-1.5"
                      />
                    </label>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <label className="field-label">
                      Kategori
                      <select
                        value={attireCategory}
                        onChange={(e) => setAttireCategory(e.target.value as AttireCategory)}
                        className="field mt-1.5"
                      >
                        {ATTIRE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field-label">
                      Ukuran
                      <select
                        value={size}
                        onChange={(e) => setSize(e.target.value as AttireSize)}
                        className="field mt-1.5"
                      >
                        {ATTIRE_SIZES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field-label">
                      Status
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as AttireStatus)}
                        className="field mt-1.5"
                      >
                        {ATTIRE_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="field-label">
                    Harga Sewa (Rp)
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="field mt-1.5"
                    />
                  </label>
                </>
              )}

              <label className="field-label">
                Catatan (opsional)
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Detail look, aksesoris, atau catatan perawatan..."
                  className="field mt-1.5 min-h-20 resize-none"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="filter-btn">
                  Batal
                </button>
                <button type="submit" className="primary-btn">
                  {editingId ? "Simpan Perubahan" : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2224]/50 p-4 backdrop-blur-sm"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#eee5e1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-xl text-[#332b2d]">Hapus Data?</h3>
            <p className="mt-2 text-xs leading-5 text-[#7f7476]">
              Apakah Anda yakin ingin menghapus <strong>{deleteTarget.name}</strong>? Tindakan ini
              tidak dapat dibatalkan.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="filter-btn">
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (isMakeup) onDeleteMakeup(deleteTarget.id);
                  else onDeleteAttire(deleteTarget.id);
                  notify(`${deleteTarget.name} berhasil dihapus`);
                  setDeleteTarget(null);
                }}
                className="primary-btn bg-[#b94d52] hover:bg-[#9c3e43]"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
