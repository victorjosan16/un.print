"use client";

import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Sparkline } from "@/components/charts/Sparkline";
import { Delta, IconTile, type Tone } from "./primitives";

const SPARK: Record<Tone, string> = {
  pink: "#e4087e",
  yellow: "#f7b900",
  sky: "#0aa3dc",
  violet: "#8b5cf6",
  green: "#10b981",
  navy: "#243256",
  orange: "#ff7a1a",
  red: "#e11d48",
};

export function KpiCard({
  icon,
  tone,
  label,
  value,
  unit = "MDL",
  delta,
  deltaSuffix = "față de luna trecută",
  invert,
  spark,
  foot,
  className,
}: {
  icon: LucideIcon;
  tone: Tone;
  label: string;
  value: string;
  unit?: string;
  delta?: number;
  deltaSuffix?: string;
  invert?: boolean;
  spark?: number[];
  foot?: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("card relative overflow-hidden p-4 sm:p-5", className)}>
      <div className="flex items-start gap-3.5">
        <IconTile icon={icon} tone={tone} size={46} />
        <div className="min-w-0 flex-1">
          <p className={clsx("text-[12.5px] leading-snug font-semibold text-muted max-sm:line-clamp-2 sm:truncate", spark && "sm:pr-14")}>{label}</p>
          <p className="mt-1 text-[22px] leading-none font-extrabold tracking-[-0.03em] whitespace-nowrap num sm:text-[25px]">
            {value}
            {unit && <span className="ml-1 text-[14px] font-bold text-navy-400 sm:text-[15px]">{unit}</span>}
          </p>
          <div className="mt-2.5">{delta !== undefined ? <Delta value={delta} suffix={deltaSuffix} invert={invert} /> : foot}</div>
        </div>
      </div>
      {spark && (
        <div className="absolute top-4 right-4 hidden opacity-90 sm:block">
          <Sparkline data={spark} color={SPARK[tone]} id={label.replace(/\W/g, "")} width={56} height={24} />
        </div>
      )}
    </div>
  );
}
