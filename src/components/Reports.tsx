import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Camera,
  ChevronDown,
  Download,
  FileDown,
  Printer,
  Shirt,
  TrendingUp,
} from "lucide-react";
import { ReportPeriod, Transaction } from "../types";
import {
  downloadCsv,
  formatCompactRupiah,
  formatDisplayDate,
  formatMonthLabel,
  formatRupiah,
  getMonthKey,
  getTodayIsoDate,
} from "../utils/format";
import { ChartPoint, RevenueChart } from "./Common";

const PERIODS: ReportPeriod[] = ["Harian", "Mingguan", "Bulanan", "Tahunan"];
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

function shiftIsoDate(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

export function Reports({
  transactions,
  notify,
}: {
  transactions: Transaction[];
  notify: (s: string) => void;
}) {
  const todayIso = getTodayIsoDate();
  const currentMonth = todayIso.slice(0, 7);
  const currentYear = todayIso.slice(0, 4);

  const rangeOptions = useMemo(() => {
    const daySet = new Set<string>([todayIso]);
    const monthSet = new Set<string>([currentMonth]);
    const yearSet = new Set<string>([currentYear]);

    transactions.forEach((t) => {
      if (t.isoDate) {
        daySet.add(t.isoDate);
        monthSet.add(getMonthKey(t.isoDate));
        yearSet.add(t.isoDate.slice(0, 4));
      }
    });

    const daily = Array.from(daySet)
      .sort((a, b) => b.localeCompare(a))
      .map((d) => ({ value: d, label: formatDisplayDate(d) }));

    const weekly = [
      {
        value: "7d",
        label: `7 Hari Terakhir (${formatDisplayDate(shiftIsoDate(todayIso, -6))} – ${formatDisplayDate(todayIso)})`,
      },
      { value: "14d", label: `14 Hari Terakhir` },
      { value: "30d", label: `30 Hari Terakhir` },
    ];

    const monthly = Array.from(monthSet)
      .sort((a, b) => b.localeCompare(a))
      .map((m) => ({ value: m, label: formatMonthLabel(m) }));

    const yearly = Array.from(yearSet)
      .sort((a, b) => b.localeCompare(a))
      .map((y) => ({ value: y, label: `Tahun ${y}` }));

    return {
      Harian: daily,
      Mingguan: weekly,
      Bulanan: monthly,
      Tahunan: yearly,
    } satisfies Record<ReportPeriod, { value: string; label: string }[]>;
  }, [transactions, todayIso, currentMonth, currentYear]);

  const [period, setPeriod] = useState<ReportPeriod>("Bulanan");
  const [rangeValue, setRangeValue] = useState<string>(currentMonth);

  useEffect(() => {
    const options = rangeOptions[period];
    if (!options.some((o) => o.value === rangeValue)) {
      setRangeValue(options[0]?.value ?? "");
    }
  }, [period, rangeOptions, rangeValue]);

  function handlePeriodChange(next: ReportPeriod) {
    setPeriod(next);
    setRangeValue(rangeOptions[next][0]?.value ?? "");
  }

  const currentRangeLabel =
    rangeOptions[period].find((r) => r.value === rangeValue)?.label ?? rangeValue;

  const scopedTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (period === "Harian") return t.isoDate === rangeValue;
      if (period === "Bulanan" || period === "Tahunan") return t.isoDate.startsWith(rangeValue);
      const days = rangeValue === "14d" ? 13 : rangeValue === "30d" ? 29 : 6;
      const startIso = shiftIsoDate(todayIso, -days);
      return t.isoDate >= startIso && t.isoDate <= todayIso;
    });
  }, [transactions, period, rangeValue, todayIso]);

  const reportSummary = useMemo(() => {
    const sum = (kind: "in" | "out", category?: "makeup" | "attire") =>
      scopedTransactions
        .filter((t) => t.kind === kind && (!category || t.category === category))
        .reduce((acc, t) => acc + t.amount, 0);

    const income = sum("in");
    const expense = sum("out");
    const profit = income - expense;

    const makeupIn = sum("in", "makeup");
    const makeupOut = sum("out", "makeup");
    const attireIn = sum("in", "attire");
    const attireOut = sum("out", "attire");

    return {
      income,
      expense,
      profit,
      margin: income > 0 ? ((profit / income) * 100).toFixed(1) : "0.0",
      makeup: { in: makeupIn, out: makeupOut, net: makeupIn - makeupOut },
      attire: { in: attireIn, out: attireOut, net: attireIn - attireOut },
    };
  }, [scopedTransactions]);

  const chartData: ChartPoint[] = useMemo(() => {
    if (period === "Tahunan") {
      return MONTHS_SHORT.map((m, idx) => {
        const key = `${rangeValue}-${String(idx + 1).padStart(2, "0")}`;
        const list = scopedTransactions.filter((t) => t.isoDate.startsWith(key));
        return {
          month: m,
          income: list.filter((t) => t.kind === "in").reduce((a, b) => a + b.amount, 0),
          expense: list.filter((t) => t.kind === "out").reduce((a, b) => a + b.amount, 0),
        };
      });
    }

    if (scopedTransactions.length === 0) {
      return [
        {
          month: period === "Harian" ? formatDisplayDate(rangeValue).slice(0, 6) : "Belum ada data",
          income: 0,
          expense: 0,
        },
      ];
    }

    const byDate = new Map<string, { income: number; expense: number; label: string }>();
    [...scopedTransactions]
      .sort((a, b) => a.isoDate.localeCompare(b.isoDate))
      .forEach((t) => {
        const existing = byDate.get(t.isoDate) ?? {
          income: 0,
          expense: 0,
          label: t.date.slice(0, 6),
        };
        if (t.kind === "in") existing.income += t.amount;
        else existing.expense += t.amount;
        byDate.set(t.isoDate, existing);
      });

    return Array.from(byDate.values()).map((v) => ({
      month: v.label,
      income: v.income,
      expense: v.expense,
    }));
  }, [period, rangeValue, scopedTransactions]);

  function handleExportExcel() {
    const rows: (string | number)[][] = [
      ["RINGKASAN PERIODE", currentRangeLabel, "", "", ""],
      ["Total Pemasukan", reportSummary.income, "", "", ""],
      ["Total Pengeluaran", reportSummary.expense, "", "", ""],
      ["Keuntungan Bersih", reportSummary.profit, "", "", ""],
      ["Margin (%)", `${reportSummary.margin}%`, "", "", ""],
      ["", "", "", "", ""],
      ["LAYANAN", "Pemasukan", "Pengeluaran", "Profit Bersih", ""],
      ["Makeup", reportSummary.makeup.in, reportSummary.makeup.out, reportSummary.makeup.net, ""],
      ["Attire", reportSummary.attire.in, reportSummary.attire.out, reportSummary.attire.net, ""],
      ["", "", "", "", ""],
      ["ID Transaksi", "Pelanggan / Vendor", "Detail", "Tanggal", "Nominal (Rp)"],
      ...scopedTransactions.map((t) => [
        t.id,
        t.name,
        t.service,
        t.date,
        t.kind === "out" ? -t.amount : t.amount,
      ]),
    ];

    downloadCsv(
      `laporan-${period.toLowerCase()}-${rangeValue}.csv`,
      ["Kolom 1", "Kolom 2", "Kolom 3", "Kolom 4", "Kolom 5"],
      rows,
    );
    notify("Laporan Excel (.csv) berhasil diunduh");
  }

  function handleExportPdf() {
    notify("Menyiapkan tampilan PDF — pilih 'Save as PDF' pada dialog cetak");
    window.setTimeout(() => window.print(), 250);
  }

  const metrics = [
    {
      label: "Makeup",
      income: reportSummary.makeup.in,
      expense: reportSummary.makeup.out,
      net: reportSummary.makeup.net,
    },
    {
      label: "Attire",
      income: reportSummary.attire.in,
      expense: reportSummary.attire.out,
      net: reportSummary.attire.net,
    },
  ];

  return (
    <div className="page-wrap">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="eyebrow">Business intelligence</span>
          <h2 className="page-title">Laporan Keuangan</h2>
          <p className="page-subtitle">Analisis performa dan profitabilitas bisnis Anda.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleExportPdf} className="filter-btn">
            <FileDown size={15} /> PDF
          </button>
          <button type="button" onClick={handleExportExcel} className="filter-btn">
            <Download size={15} /> Excel
          </button>
          <button type="button" onClick={() => window.print()} className="primary-btn">
            <Printer size={15} /> Cetak
          </button>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-2">
        {PERIODS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => handlePeriodChange(p)}
            className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
              period === p
                ? "bg-[#a9666b] text-white"
                : "border border-[#e9e0dc] bg-white text-[#85797b] hover:bg-[#fdf9f7]"
            }`}
          >
            {p}
          </button>
        ))}

        <div className="relative ml-auto">
          <CalendarDays
            size={14}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#776c6e]"
          />
          <select
            aria-label="Pilih rentang periode"
            value={rangeValue}
            onChange={(e) => setRangeValue(e.target.value)}
            className="filter-btn appearance-none pl-9 pr-8"
          >
            {rangeOptions[period].map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={13}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#776c6e]"
          />
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <div className="report-hero bg-[#493d40] text-white">
          <span>Total Pemasukan</span>
          <strong>{formatRupiah(reportSummary.income)}</strong>
          <small>
            <ArrowUpRight size={13} /> Periode {currentRangeLabel}
          </small>
        </div>
        <div className="report-hero bg-[#f0e2d6] text-[#4b3d3e]">
          <span>Total Pengeluaran</span>
          <strong>{formatRupiah(reportSummary.expense)}</strong>
          <small>
            <ArrowDownRight size={13} /> Beban operasional & perawatan
          </small>
        </div>
        <div className="report-hero bg-[#ad6d72] text-white">
          <span>Keuntungan Bersih</span>
          <strong>{formatRupiah(reportSummary.profit)}</strong>
          <small>
            <TrendingUp size={13} /> Margin {reportSummary.margin}%
          </small>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <section className="soft-card p-5 sm:p-6">
          <div>
            <h3 className="section-title">Tren Profitabilitas</h3>
            <p className="section-note">
              Perbandingan pemasukan dan pengeluaran ({currentRangeLabel})
            </p>
          </div>
          <RevenueChart data={chartData} />
        </section>

        <section className="soft-card p-5 sm:p-6">
          <h3 className="section-title">Ringkasan per Layanan</h3>
          <p className="section-note">Periode {currentRangeLabel}</p>
          <div className="mt-6 space-y-4">
            {metrics.map((m, i) => (
              <div key={m.label} className="rounded-2xl bg-[#faf7f5] p-4">
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold text-[#54484b]">
                    {i ? <Shirt size={16} /> : <Camera size={16} />}
                    {m.label}
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      m.net >= 0 ? "text-[#5c7d6c]" : "text-[#b55e63]"
                    }`}
                  >
                    {formatCompactRupiah(m.net)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-[10px] text-[#988d8f]">
                  <div>
                    Pemasukan
                    <br />
                    <b className="mt-1 block text-xs text-[#584d50]">
                      {formatCompactRupiah(m.income)}
                    </b>
                  </div>
                  <div>
                    Pengeluaran
                    <br />
                    <b className="mt-1 block text-xs text-[#584d50]">
                      {formatCompactRupiah(m.expense)}
                    </b>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
