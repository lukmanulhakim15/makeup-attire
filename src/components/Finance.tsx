import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Download,
  Plus,
  Search,
  TrendingUp,
} from "lucide-react";
import { FinanceTab, Transaction } from "../types";
import { downloadCsv, formatCompactRupiah, formatMonthLabel, getMonthKey } from "../utils/format";
import { StatCard } from "./Common";
import { TransactionTable } from "./TransactionTable";

const FINANCE_TABS: FinanceTab[] = [
  "Semua",
  "Pemasukan Makeup",
  "Pengeluaran Makeup",
  "Pemasukan Attire",
  "Pengeluaran Attire",
];

export function Finance({
  transactions,
  activeTab,
  setActiveTab,
  onOpenAdd,
  onEdit,
  onDelete,
  onToggleStatus,
  notify,
}: {
  transactions: Transaction[];
  activeTab: FinanceTab;
  setActiveTab: (tab: FinanceTab) => void;
  onOpenAdd: (defaultTab?: FinanceTab) => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
  notify: (s: string) => void;
}) {
  const [selectedMonth, setSelectedMonth] = useState("ALL");
  const [search, setSearch] = useState("");

  const availableMonths = useMemo(() => {
    const keys = Array.from(new Set(transactions.map((t) => getMonthKey(t.isoDate))));
    return keys.sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const monthScoped = useMemo(() => {
    return selectedMonth === "ALL"
      ? transactions
      : transactions.filter((t) => getMonthKey(t.isoDate) === selectedMonth);
  }, [transactions, selectedMonth]);

  const summary = useMemo(() => {
    const income = monthScoped.filter((t) => t.kind === "in").reduce((acc, t) => acc + t.amount, 0);
    const expense = monthScoped
      .filter((t) => t.kind === "out")
      .reduce((acc, t) => acc + t.amount, 0);
    const profit = income - expense;
    return { income, expense, profit };
  }, [monthScoped]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return monthScoped
      .filter((t) => {
        if (activeTab === "Pemasukan Makeup") return t.kind === "in" && t.category === "makeup";
        if (activeTab === "Pengeluaran Makeup") return t.kind === "out" && t.category === "makeup";
        if (activeTab === "Pemasukan Attire") return t.kind === "in" && t.category === "attire";
        if (activeTab === "Pengeluaran Attire") return t.kind === "out" && t.category === "attire";
        return true;
      })
      .filter((t) => {
        if (!q) return true;
        return (
          t.id.toLowerCase().includes(q) ||
          t.name.toLowerCase().includes(q) ||
          t.service.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.isoDate.localeCompare(a.isoDate));
  }, [monthScoped, activeTab, search]);

  function handleExport() {
    if (filteredTransactions.length === 0) {
      notify("Tidak ada transaksi untuk diekspor");
      return;
    }
    const slug = activeTab.toLowerCase().replace(/\s+/g, "-");
    const periodTag = selectedMonth === "ALL" ? "semua-bulan" : selectedMonth;
    downloadCsv(
      `keuangan-${slug}-${periodTag}.csv`,
      [
        "ID Transaksi",
        "Pelanggan / Vendor",
        "Detail",
        "Kategori",
        "Jenis",
        "Tanggal",
        "Jumlah (Rp)",
        "Status",
      ],
      filteredTransactions.map((t) => [
        t.id,
        t.name,
        t.service,
        t.category === "makeup" ? "Makeup" : "Attire",
        t.kind === "in" ? "Pemasukan" : "Pengeluaran",
        t.date,
        t.amount,
        t.status,
      ]),
    );
    notify(`Export ${filteredTransactions.length} transaksi berhasil diunduh`);
  }

  return (
    <div className="page-wrap">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="eyebrow">Cashflow center</span>
          <h2 className="page-title">Keuangan</h2>
          <p className="page-subtitle">Catat dan pantau seluruh arus kas bisnis secara terpisah.</p>
        </div>
        <button type="button" onClick={() => onOpenAdd(activeTab)} className="primary-btn">
          <Plus size={17} /> Tambah Transaksi
        </button>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        <StatCard
          label={
            selectedMonth === "ALL"
              ? "Total Pemasukan"
              : `Pemasukan ${formatMonthLabel(selectedMonth)}`
          }
          value={formatCompactRupiah(summary.income)}
          note={`${monthScoped.filter((t) => t.kind === "in").length} trx`}
          icon={ArrowDownRight}
          tone="sage"
        />
        <StatCard
          label={
            selectedMonth === "ALL"
              ? "Total Pengeluaran"
              : `Pengeluaran ${formatMonthLabel(selectedMonth)}`
          }
          value={formatCompactRupiah(summary.expense)}
          note={`${monthScoped.filter((t) => t.kind === "out").length} trx`}
          icon={ArrowUpRight}
          tone="sand"
          positive={false}
        />
        <StatCard
          label="Keuntungan Bersih"
          value={formatCompactRupiah(summary.profit)}
          note={
            summary.income > 0
              ? `Margin ${Math.round((summary.profit / summary.income) * 100)}%`
              : "0%"
          }
          icon={TrendingUp}
          tone="charcoal"
          positive={summary.profit >= 0}
        />
      </div>

      <section className="soft-card mt-5 overflow-hidden">
        <div className="border-b border-[#eee7e3] px-5 pt-2 sm:px-6">
          <div className="flex gap-6 overflow-x-auto">
            {FINANCE_TABS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTab(t)}
                className={`whitespace-nowrap border-b-2 py-4 text-xs font-semibold transition ${
                  activeTab === t
                    ? "border-[#a96368] text-[#934f55]"
                    : "border-transparent text-[#9b9092] hover:text-[#5c5053]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h3 className="section-title">{activeTab}</h3>
            <p className="section-note">
              {filteredTransactions.length} transaksi tercatat
              {selectedMonth === "ALL"
                ? " (semua periode)"
                : ` · ${formatMonthLabel(selectedMonth)}`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9b8f91]"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari transaksi..."
                className="h-9 w-44 rounded-xl border border-[#e9e0dc] bg-[#faf8f6] pl-8 pr-3 text-[11px] outline-none focus:border-[#bd8486]"
              />
            </label>
            <div className="relative">
              <CalendarDays
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#776c6e]"
              />
              <select
                aria-label="Filter bulan"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="filter-btn h-9 appearance-none pl-8 pr-8"
              >
                <option value="ALL">Semua Bulan</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthLabel(m)}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#776c6e]"
              />
            </div>
            <button type="button" onClick={handleExport} className="filter-btn h-9">
              <Download size={14} /> Export
            </button>
          </div>
        </div>

        <TransactionTable
          items={filteredTransactions}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleStatus={onToggleStatus}
        />
      </section>
    </div>
  );
}
