"use client";

import { useState } from "react";

export function Donut({ data, size = 200, thickness = 26, center }: { data: { name: string; value: number; color: string }[]; size?: number; thickness?: number; center?: { label: string; value: string } }) {
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let acc = 0;
  const gap = 2.5;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f3f5fa" strokeWidth={thickness} />
        {data.map((d, i) => {
          const len = (d.value / total) * c;
          const el = (
            <circle
              key={d.name}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={d.color}
              strokeWidth={hover === i ? thickness + 6 : thickness}
              strokeDasharray={`${Math.max(0, len - gap)} ${c}`}
              strokeDashoffset={-acc}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              className="cursor-pointer transition-[stroke-width] duration-150"
            />
          );
          acc += len;
          return el;
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        {hover !== null ? (
          <>
            <span className="max-w-[60%] text-[11px] leading-tight font-semibold text-muted">{data[hover]!.name}</span>
            <span className="mt-1 text-[20px] font-extrabold num">{((data[hover]!.value / total) * 100).toFixed(1).replace(".", ",")}%</span>
          </>
        ) : (
          center && (
            <>
              <span className="text-[11.5px] font-semibold text-muted">{center.label}</span>
              <span className="mt-0.5 text-[18px] font-extrabold tracking-tight num">{center.value}</span>
            </>
          )
        )}
      </div>
    </div>
  );
}
