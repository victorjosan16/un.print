"use client";

import clsx from "clsx";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import { UIContext, type ModalName, type ModalProps, type ToastTone } from "@/components/ui/ui-context";
import { AddExpenseModal, CloseOrderModal, ConfirmStatusModal, NewOrderModal, OrderDetailsModal, ReopenOrderModal } from "./order-modals";
import { AddFromStockModal, MaterialModal, StockInModal } from "./stock-modals";
import { ConfirmDeleteModal, ExportReportModal, InstallPwaModal, NewClientModal, NotificationsModal, ServiceModal } from "./misc-modals";
import { asset } from "@/lib/base";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const REGISTRY: Record<ModalName, ComponentType<any>> = {
  confirmStatus: ConfirmStatusModal,
  newClient: NewClientModal,
  newOrder: NewOrderModal,
  orderDetails: OrderDetailsModal,
  addExpense: AddExpenseModal,
  addFromStock: AddFromStockModal,
  stockIn: StockInModal,
  material: MaterialModal,
  service: ServiceModal,
  exportReport: ExportReportModal,
  closeOrder: CloseOrderModal,
  reopenOrder: ReopenOrderModal,
  confirmDelete: ConfirmDeleteModal,
  notifications: NotificationsModal,
  installPwa: InstallPwaModal,
};

type Entry = { key: number; name: ModalName; props: ModalProps };
type Toast = { key: number; title: string; text?: string; tone: ToastTone };

let seq = 0;

export function UIProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<Entry[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const open = useCallback((name: ModalName, props: ModalProps = {}) => setStack((s) => [...s, { key: ++seq, name, props }]), []);
  const close = useCallback(() => setStack((s) => s.slice(0, -1)), []);
  const toast = useCallback((title: string, opts?: { text?: string; tone?: ToastTone }) => {
    const key = ++seq;
    setToasts((t) => [...t.slice(-2), { key, title, text: opts?.text, tone: opts?.tone ?? "success" }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), 4200);
  }, []);

  // lock page scroll while a modal is open
  useEffect(() => {
    document.documentElement.style.overflow = stack.length ? "hidden" : "";
  }, [stack.length]);

  // offer installation once, on phones, when the browser allows it
  useEffect(() => {
    const onPrompt = () => {
      if (window.matchMedia("(max-width: 1023px)").matches && !localStorage.getItem("unprint-pwa-asked")) {
        localStorage.setItem("unprint-pwa-asked", "1");
        setTimeout(() => open("installPwa"), 2500);
      }
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register(asset("/sw.js")).catch(() => {});
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, [open]);

  const value = useMemo(() => ({ open, close, toast }), [open, close, toast]);

  return (
    <UIContext.Provider value={value}>
      {children}
      {stack.map((e) => {
        const C = REGISTRY[e.name];
        return <C key={e.key} {...e.props} onClose={close} />;
      })}
      <div className="pointer-events-none fixed inset-x-3 bottom-[calc(92px+env(safe-area-inset-bottom))] z-[95] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end lg:bottom-6">
        {toasts.map((t) => (
          <ToastView key={t.key} t={t} onClose={() => setToasts((ts) => ts.filter((x) => x.key !== t.key))} />
        ))}
      </div>
    </UIContext.Provider>
  );
}

function ToastView({ t, onClose }: { t: Toast; onClose: () => void }) {
  const cfg = {
    success: { icon: CheckCircle2, cls: "text-emerald-400" },
    info: { icon: Info, cls: "text-cyan" },
    warning: { icon: AlertTriangle, cls: "text-sun-400" },
    error: { icon: XCircle, cls: "text-rose-400" },
  }[t.tone];
  const Icon = cfg.icon;
  return (
    <div className="pointer-events-auto flex w-full max-w-[380px] animate-toast-in items-start gap-3 rounded-2xl bg-navy-950 px-4 py-3.5 text-white shadow-pop">
      <Icon className={clsx("mt-0.5 h-5 w-5 shrink-0", cfg.cls)} />
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-semibold">{t.title}</p>
        {t.text && <p className="mt-0.5 text-[12.5px] text-white/65">{t.text}</p>}
      </div>
      <button type="button" onClick={onClose} className="text-white/50 hover:text-white" aria-label="Închide notificarea">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
