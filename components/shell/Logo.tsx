import clsx from "clsx";
import Link from "next/link";
import { asset } from "@/lib/base";

/** Logo un.print: mascota + wordmark. `tone` = fundalul pe care stă. */
export function Logo({ tone = "dark", slogan = true, size = "md", className }: { tone?: "dark" | "light"; slogan?: boolean; size?: "sm" | "md"; className?: string }) {
  const sm = size === "sm";
  return (
    <Link href="/" prefetch={false} className={clsx("group flex shrink-0 items-center gap-2", className)} aria-label="un.print — Dashboard">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/brand/mascot-sm.png")} alt="" className={clsx("w-auto drop-shadow-[0_4px_10px_rgb(228_8_126/0.25)] transition-transform group-hover:-rotate-3", sm ? "h-8" : "h-10")} />
      <span className="flex flex-col leading-none">
        <span className={clsx("font-extrabold tracking-[-0.04em]", sm ? "text-[21px]" : "text-[25px]")}>
          <span className={tone === "dark" ? "text-white" : "text-navy-900"}>un</span>
          <span className="text-[#ff2a4f]">.</span>
          <span className="wordmark-print">print</span>
        </span>
        {slogan && (
          <span className={clsx("mt-1 text-[10.5px] font-semibold italic tracking-[0.01em]", tone === "dark" ? "text-white/55" : "text-muted")}>O pată personalizată.</span>
        )}
      </span>
    </Link>
  );
}
