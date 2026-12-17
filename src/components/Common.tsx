import { useEffect, useState } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { DEFAULT_LOGO_URL } from "../data/seed";
import { formatCompactRupiah, formatRupiah } from "../utils/format";

export function Brand({
  light = false,
  businessName = "Amanda Makeup & Attire",
  logo = DEFAULT_LOGO_URL,
}: {
  light?: boolean;
  businessName?: string;
  logo?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const words = businessName.trim().split(/\s+/);
  const title = words[0] || "Amanda";
  const subtitle = words.slice(1).join(" ") || "Makeup & Attire";
  const logoSrc = logo || DEFAULT_LOGO_URL;

  useEffect(() => {
    setImgError(false);
  }, [logoSrc]);

  return (
    <div className="flex items-center gap-3">
      <div className={`brand-mark overflow-hidden ${light ? "brand-mark-light" : ""}`}>
        {!imgError && logoSrc ? (
          <img
            src={logoSrc}
            alt={businessName}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <Sparkles size={18} strokeWidth={1.8} />
        )}
      </div>
      <div>
        <div
          className={`font-serif text-xl leading-none ${light ? "text-white" : "text-[#332b2d]"}`}
        >
          {title}
        </div>
        <div
          className={`mt-1 text-[8px] font-bold uppercase tracking-[0.27em] ${light ? "text-white/60" : "text-[#a97976]"}`}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  note,
  icon: Icon,
  tone = "rose",
  positive = true,
}: {
  label: string;
  value: string;
  note: string;
  icon: typeof Sparkles;
  tone?: string;
  positive?: boolean;
}) {
  return (
    <div className="soft-card p-5">
      <div className="flex items-start justify-between">
        <div className={`stat-icon stat-${tone}`}>
          <Icon size={19} strokeWidth={1.8} />
        </div>
        <span
          className={`flex items-center gap-1 text-[10px] font-semibold ${
            positive ? "text-[#639176]" : "text-[#b55e63]"
          }`}
        >
          <ArrowUpRight size={12} className={positive ? "" : "rotate-90"} /> {note}
        </span>
      </div>
      <p className="mt-6 text-[11px] font-medium text-[#8e8385]">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-[#352f31]">{value}</p>
    </div>
  );
}

export interface ChartPoint {
  month: string;
  income: number;
  expense: number;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M${points[0].x} ${points[0].y}`;
  let d = `M${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const midX = (curr.x + next.x) / 2;
    d += ` C${midX} ${curr.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
  }
  return d;
}

export function RevenueChart({ data }: { data: ChartPoint[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 760;
  const startX = 48;
  const endX = 735;
  const topY = 24;
  const bottomY = 186;

  const maxVal = Math.max(1_000_000, ...data.flatMap((d) => [d.income, d.expense]));
  const paddedMax = maxVal * 1.12;

  const stepX = data.length > 1 ? (endX - startX) / (data.length - 1) : 0;

  const toY = (val: number) => {
    const ratio = Math.max(0, Math.min(1, val / paddedMax));
    return bottomY - ratio * (bottomY - topY);
  };

  const incomePoints = data.map((d, i) => ({
    x: startX + i * stepX,
    y: toY(d.income),
  }));
  const expensePoints = data.map((d, i) => ({
    x: startX + i * stepX,
    y: toY(d.expense),
  }));

  const incomeLine = buildSmoothPath(incomePoints);
  const expenseLine = buildSmoothPath(expensePoints);
  const areaPath =
    incomePoints.length > 0
      ? `${incomeLine} L${incomePoints[incomePoints.length - 1].x} ${bottomY} L${incomePoints[0].x} ${bottomY} Z`
      : "";

  const activePoint = hoveredIdx !== null ? data[hoveredIdx] : null;
  const activeCoord = hoveredIdx !== null ? incomePoints[hoveredIdx] : null;

  return (
    <div className="relative mt-6 h-[230px]">
      <svg
        viewBox={`0 0 ${width} 220`}
        className="h-full w-full overflow-visible"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {[24, 68, 112, 156].map((y) => (
          <line key={y} x1="40" x2="745" y1={y} y2={y} stroke="#eee7e2" strokeDasharray="4 7" />
        ))}
        <defs>
          <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#b97478" stopOpacity=".22" />
            <stop offset="1" stopColor="#b97478" stopOpacity="0" />
          </linearGradient>
        </defs>
        {areaPath && <path d={areaPath} fill="url(#area)" />}
        {incomeLine && (
          <path d={incomeLine} fill="none" stroke="#ad6d72" strokeWidth="3" strokeLinecap="round" />
        )}
        {expenseLine && (
          <path
            d={expenseLine}
            fill="none"
            stroke="#d5b68e"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
        )}

        {hoveredIdx !== null && activeCoord && (
          <line
            x1={activeCoord.x}
            x2={activeCoord.x}
            y1={topY}
            y2={bottomY}
            stroke="#d8c3bf"
            strokeDasharray="3 3"
          />
        )}

        {data.map((d, i) => {
          const inc = incomePoints[i];
          const exp = expensePoints[i];
          const isActive = hoveredIdx === i;
          return (
            <g key={d.month}>
              <text
                x={inc.x}
                y="214"
                textAnchor="middle"
                fontSize="10"
                fontWeight={isActive ? "700" : "500"}
                fill={isActive ? "#8b4e54" : "#998e90"}
              >
                {d.month}
              </text>
              <circle
                cx={inc.x}
                cy={inc.y}
                r={isActive ? 5.5 : 3.5}
                fill={isActive ? "#9b555b" : "#fff"}
                stroke="#ad6d72"
                strokeWidth="2.5"
              />
              <circle
                cx={exp.x}
                cy={exp.y}
                r={isActive ? 4.5 : 3}
                fill={isActive ? "#b99262" : "#fff"}
                stroke="#d5b68e"
                strokeWidth="2"
              />
              <rect
                x={inc.x - 36}
                y={0}
                width={72}
                height={210}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onClick={() => setHoveredIdx(isActive ? null : i)}
              />
            </g>
          );
        })}
      </svg>

      {activePoint && activeCoord && (
        <div
          className="pointer-events-none absolute top-1 z-10 min-w-[165px] -translate-x-1/2 rounded-xl border border-[#eee5e0] bg-white/95 px-3.5 py-2.5 text-[11px] shadow-lg backdrop-blur"
          style={{
            left: `${Math.max(14, Math.min(86, (activeCoord.x / width) * 100))}%`,
          }}
        >
          <p className="font-semibold text-[#3f3538]">{activePoint.month}</p>
          <div className="mt-1.5 space-y-1">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#8a7f81]">Pemasukan</span>
              <span className="font-semibold text-[#547e69]">
                {formatCompactRupiah(activePoint.income)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#8a7f81]">Pengeluaran</span>
              <span className="font-semibold text-[#b55e63]">
                {formatCompactRupiah(activePoint.expense)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-[#f1e9e5] pt-1">
              <span className="text-[#8a7f81]">Laba</span>
              <span className="font-bold text-[#3f3538]">
                {formatRupiah(activePoint.income - activePoint.expense)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
