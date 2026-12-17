import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Camera,
  ChevronDown,
  ChevronRight,
  Plus,
  Shirt,
  TrendingUp,
} from "lucide-react";
import { AttireItem, MakeupItem, Page, Transaction } from "../types";
import { formatCompactRupiah, formatTodayIndonesian } from "../utils/format";
import { ChartPoint, RevenueChart, StatCard } from "./Common";
import { TransactionTable } from "./TransactionTable";

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function Dashboard({
  adminName,
  transactions,
  makeupItems,
  attireItems,
  go,
  onOpenAdd,
  onEditTransaction,
  onDeleteTransaction,
  onToggleTransactionStatus,
}: {
  adminName: string;
  transactions: Transaction[];
  makeupItems: MakeupItem[];
  attireItems: AttireItem[];
  go: (p: Page) => void;
  onOpenAdd: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onToggleTransactionStatus: (id: string) => void;
}) {
  const currentYear = String(new Date().getFullYear());

  const availableYears = useMemo(() => {
    const years = new Set<string>([currentYear]);
    transactions.forEach((t) => {
      const y = t.isoDate.slice(0, 4);
      if (/^\d{4}$/.test(y)) years.add(y);
    });
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [transactions, currentYear]);

  const [selectedYear, setSelectedYear] = useState<string>(currentYear);

  useEffect(() => {
    if (!availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[0] ?? currentYear);
    }
  }, [availableYears, selectedYear, currentYear]);

  const yearTransactions = useMemo(
    () => transactions.filter((t) => t.isoDate.startsWith(selectedYear)),
    [transactions, selectedYear],
  );

  const stats = useMemo(() => {
    const incomeList = yearTransactions.filter((t) => t.kind === "in");
    const expenseList = yearTransactions.filter((t) => t.kind === "out");
    const income = incomeList.reduce((acc, t) => acc + t.amount, 0);
    const expense = expenseList.reduce((acc, t) => acc + t.amount, 0);
    const makeupIncome = incomeList
      .filter((t) => t.category === "makeup")
      .reduce((acc, t) => acc + t.amount, 0);
    const attireIncome = incomeList
      .filter((t) => t.category === "attire")
      .reduce((acc, t) => acc + t.amount, 0);

    const makeupPct = income > 0 ? Math.round((makeupIncome / income) * 100) : 0;
    const attirePct = income > 0 ? 100 - makeupPct : 0;

    return {
      makeupCount: makeupItems.length,
      attireCount: attireItems.length,
      incomeCount: incomeList.length,
      expenseCount: expenseList.length,
      income,
      expense,
      profit: income - expense,
      makeupIncome,
      attireIncome,
      makeupPct,
      attirePct,
    };
  }, [yearTransactions, makeupItems.length, attireItems.length]);

  const chartData: ChartPoint[] = useMemo(() => {
    return MONTHS_SHORT.map((label, idx) => {
      const monthCode = `${selectedYear}-${String(idx + 1).padStart(2, "0")}`;
      const monthTx = yearTransactions.filter((t) => t.isoDate.startsWith(monthCode));
      const income = monthTx.filter((t) => t.kind === "in").reduce((a, b) => a + b.amount, 0);
      const expense = monthTx.filter((t) => t.kind === "out").reduce((a, b) => a + b.amount, 0);
      return { month: label, income, expense };
    });
  }, [selectedYear, yearTransactions]);

  const recentTransactions = useMemo(
    () => [...transactions].sort((a, b) => b.isoDate.localeCompare(a.isoDate)),
    [transactions],
  );

  const firstName = adminName.trim().split(/\s+/)[0] || "Amanda";

  return (
    <div className="page-wrap">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="eyebrow">{formatTodayIndonesian()}</span>
          <h2 className="page-title">Selamat datang, {firstName}</h2>
          <p className="page-subtitle">Berikut ringkasan performa bisnis Anda.</p>
        </div>
        <button type="button" onClick={onOpenAdd} className="primary-btn">
          <Plus size={17} /> Tambah Transaksi
        </button>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Portofolio Makeup"
          value={String(stats.makeupCount)}
          note="Karya"
          icon={Camera}
        />
        <StatCard
          label="Koleksi Attire"
          value={String(stats.attireCount)}
          note="Item"
          icon={Shirt}
          tone="gold"
        />
        <StatCard
          label="Total Pemasukan"
          value={formatCompactRupiah(stats.income)}
          note={`${stats.incomeCount} trx`}
          icon={ArrowDownRight}
          tone="sage"
        />
        <StatCard
          label="Total Pengeluaran"
          value={formatCompactRupiah(stats.expense)}
          note={`${stats.expenseCount} trx`}
          icon={ArrowUpRight}
          tone="sand"
          positive={false}
        />
        <StatCard
          label="Keuntungan Bersih"
          value={formatCompactRupiah(stats.profit)}
          note={stats.income > 0 ? `${Math.round((stats.profit / stats.income) * 100)}%` : "0%"}
          icon={TrendingUp}
          tone="charcoal"
          positive={stats.profit >= 0}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.65fr_.85fr]">
        <section className="soft-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="section-title">Arus Keuangan</h3>
              <p className="section-note">Pemasukan dan pengeluaran tahun {selectedYear}</p>
            </div>
            <div className="relative">
              <select
                aria-label="Pilih tahun grafik"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="filter-btn appearance-none pr-8"
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    Tahun {y}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#776c6e]"
              />
            </div>
          </div>
          <div className="mt-5 flex gap-5 text-[10px] font-medium text-[#756b6d]">
            <span className="flex items-center gap-2">
              <i className="h-2 w-2 rounded-full bg-[#ad6d72]" /> Pemasukan
            </span>
            <span className="flex items-center gap-2">
              <i className="h-2 w-2 rounded-full bg-[#d5b68e]" /> Pengeluaran
            </span>
          </div>
          <RevenueChart data={chartData} />
        </section>

        <section className="soft-card p-5 sm:p-6">
          <h3 className="section-title">Sumber Pendapatan</h3>
          <p className="section-note">Kontribusi per layanan tahun {selectedYear}</p>
          <div
            className="relative mx-auto mt-8 flex h-40 w-40 items-center justify-center rounded-full"
            style={{
              background:
                stats.income > 0
                  ? `conic-gradient(#ad6d72 0 ${stats.makeupPct}%, #dfc19c ${stats.makeupPct}% 100%)`
                  : "#efe7e3",
            }}
          >
            <div className="flex h-[112px] w-[112px] flex-col items-center justify-center rounded-full bg-white">
              <span className="text-[10px] text-[#9b8f91]">Total</span>
              <strong className="mt-1 text-lg text-[#3e3638]">
                {formatCompactRupiah(stats.income)}
              </strong>
            </div>
          </div>
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-[#776c6f]">
                <i className="h-2.5 w-2.5 rounded-full bg-[#ad6d72]" /> Makeup
              </span>
              <b className="text-[#4d4346]">
                {stats.makeupPct}% · {formatCompactRupiah(stats.makeupIncome)}
              </b>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-[#776c6f]">
                <i className="h-2.5 w-2.5 rounded-full bg-[#dfc19c]" /> Attire
              </span>
              <b className="text-[#4d4346]">
                {stats.attirePct}% · {formatCompactRupiah(stats.attireIncome)}
              </b>
            </div>
          </div>
        </section>
      </div>

      <section className="soft-card mt-5 overflow-hidden">
        <div className="flex items-center justify-between p-5 sm:px-6">
          <div>
            <h3 className="section-title">Transaksi Terbaru</h3>
            <p className="section-note">Aktivitas finansial terkini</p>
          </div>
          <button type="button" onClick={() => go("finance")} className="text-btn">
            Lihat semua <ChevronRight size={14} />
          </button>
        </div>
        <TransactionTable
          items={recentTransactions}
          compact
          onEdit={onEditTransaction}
          onDelete={onDeleteTransaction}
          onToggleStatus={onToggleTransactionStatus}
        />
      </section>
    </div>
  );
}
