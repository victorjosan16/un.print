"use client";

import clsx from "clsx";
import { useState } from "react";
import { amount, compact } from "@/lib/format";
import { useWidth } from "./useWidth";

type Point = { label: string; sales: number; profit: number };

const SALES = "#7c3aed";
const PROFIT = "#22c55e";
const MARGIN = "#f7b900";

/**
 * Grouped bars: vânzări (mov) + profit (verde). Optional: linia marjei (%) și etichete valori.
 */
export function SalesChart({
  data,
  height = 270,
  profitLabel = "Profit",
  showMargin = false,
  showLabels = true,
}: {
  data: Point[];
  height?: number;
  profitLabel?: string;
  showMargin?: boolean;
  showLabels?: boolean;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const w = Math.max(280, width);
  const padL = w < 480 ? 38 : 52, padR = 8, padT = showMargin ? 46 : 26, padB = 28;
  const innerW = w - padL - padR;
  const innerH = height - padT - padB;
  const maxRaw = Math.max(...data.map((d) => d.sales));
  const step = niceStep(maxRaw / 5);
  const max = Math.ceil(maxRaw / step) * step;
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const slot = innerW / data.length;
  const barW = Math.min(30, slot * 0.3);
  const y = (v: number) => padT + innerH - (v / max) * innerH;
  const cx = (i: number) => padL + slot * i + slot / 2;
  const labels = showLabels && slot > 48;

  // margin line uses its own scale in the top band
  const margins = data.map((d) => (d.profit / d.sales) * 100);
  const mMin = Math.min(...margins) - 4, mMax = Math.max(...margins) + 2;
  const my = (m: number) => 14 + (1 - (m - mMin) / (mMax - mMin)) * (padT + innerH * 0.25 - 14);
  const mLine = data.map((_, i) => `${i ? "L" : "M"}${cx(i)},${my(margins[i]!)}`).join(" ");

  return (
    <div ref={ref} className="relative w-full select-none" style={{ height }} onMouseLeave={() => setHover(null)}>
      <svg width={w} height={height} className="block overflow-visible">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={w - padR} y1={y(t)} y2={y(t)} stroke="#e6e9f1" strokeDasharray={t === 0 ? undefined : "3 4"} />
            <text x={padL - 8} y={y(t) + 4} textAnchor="end" className="fill-subtle text-[11px] num">
              {w < 480 ? compact(t) : t.toLocaleString("ro-RO")}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const active = hover === i || (hover === null && i === data.length - 1);
          return (
            <g key={d.label} onMouseEnter={() => setHover(i)}>
              <rect x={padL + slot * i} y={0} width={slot} height={height} fill="transparent" />
              {hover === i && <rect x={padL + slot * i + 2} y={padT - 6} width={slot - 4} height={innerH + 6} rx={8} fill="#0f1b3a" opacity={0.04} />}
              <rect x={cx(i) - barW - 1.5} y={y(d.sales)} width={barW} height={y(0) - y(d.sales)} rx={Math.min(5, barW / 3)} fill={SALES} opacity={active ? 1 : 0.82} />
              <rect x={cx(i) + 1.5} y={y(d.profit)} width={barW} height={y(0) - y(d.profit)} rx={Math.min(5, barW / 3)} fill={PROFIT} opacity={active ? 1 : 0.82} />
              {labels && (
                <>
                  <text x={cx(i) - barW / 2 - 1.5} y={y(d.sales) - 6} textAnchor="middle" className="fill-ink text-[10.5px] font-bold num">{d.sales.toLocaleString("ro-RO")}</text>
                  <text x={cx(i) + barW / 2 + 1.5} y={y(d.profit) - 6} textAnchor="middle" className="fill-muted text-[10.5px] font-semibold num">{d.profit.toLocaleString("ro-RO")}</text>
                </>
              )}
              <text x={cx(i)} y={height - 7} textAnchor="middle" className={clsx("text-[11.5px]", active ? "fill-ink font-bold" : "fill-muted")}>{d.label}</text>
            </g>
          );
        })}
        {showMargin && (
          <g pointerEvents="none">
            <path d={mLine} fill="none" stroke={MARGIN} strokeWidth={2.2} strokeLinejoin="round" />
            {data.map((_, i) => (
              <g key={i}>
                <circle cx={cx(i)} cy={my(margins[i]!)} r={3.5} fill="#fff" stroke={MARGIN} strokeWidth={2.2} />
                {slot > 40 && (
                  <text x={cx(i)} y={my(margins[i]!) - 8} textAnchor="middle" className={clsx("text-[10.5px] font-bold num", i === data.length - 1 ? "fill-sun-600" : "fill-muted")}>
                    {margins[i]!.toFixed(1).replace(".", ",")}%
                  </text>
                )}
              </g>
            ))}
          </g>
        )}
      </svg>
      {hover !== null && data[hover] && (
        <div
          className="pointer-events-none absolute z-10 min-w-[190px] rounded-xl bg-navy-950 px-3.5 py-2.5 text-[12px] text-white shadow-raise"
          style={{ left: Math.min(Math.max(cx(hover) - 95, 0), w - 196), top: Math.max(0, y(data[hover]!.sales) - 92) }}
        >
          <p className="mb-1.5 font-bold">{data[hover]!.label}</p>
          <TipRow color={SALES} label="Vânzări" value={`${amount(data[hover]!.sales)} MDL`} />
          <TipRow color={PROFIT} label={profitLabel} value={`${amount(data[hover]!.profit)} MDL`} />
          <TipRow color={MARGIN} label="Marjă" value={`${margins[hover]!.toFixed(1).replace(".", ",")}%`} round />
        </div>
      )}
    </div>
  );
}

function TipRow({ color, label, value, round }: { color: string; label: string; value: string; round?: boolean }) {
  return (
    <p className="mt-0.5 flex items-center justify-between gap-4">
      <span className="flex items-center gap-1.5 text-white/70">
        <i className={clsx("h-2 w-2", round ? "rounded-full" : "rounded-sm")} style={{ background: color }} />
        {label}
      </span>
      <b className="num">{value}</b>
    </p>
  );
}

export function ChartLegend({ profitLabel = "Profit", showMargin }: { profitLabel?: string; showMargin?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px] font-medium text-muted">
      <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: SALES }} />Vânzări (MDL)</span>
      <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: PROFIT }} />{profitLabel} (MDL)</span>
      {showMargin && <span className="flex items-center gap-2"><i className="h-0.5 w-4 rounded" style={{ background: MARGIN }} />Marjă (%)</span>}
    </div>
  );
}

function niceStep(raw: number) {
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
