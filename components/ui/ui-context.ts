"use client";

import { createContext, useContext } from "react";

export type ModalName =
  | "confirmStatus"
  | "newClient"
  | "newOrder"
  | "orderDetails"
  | "addExpense"
  | "addFromStock"
  | "stockIn"
  | "material"
  | "service"
  | "exportReport"
  | "closeOrder"
  | "reopenOrder"
  | "confirmDelete"
  | "notifications"
  | "installPwa";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ModalProps = Record<string, any>;

export type ToastTone = "success" | "info" | "warning" | "error";

export type UIContextValue = {
  open: (name: ModalName, props?: ModalProps) => void;
  close: () => void;
  toast: (title: string, opts?: { text?: string; tone?: ToastTone }) => void;
};

export const UIContext = createContext<UIContextValue | null>(null);

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside <UIProvider>");
  return ctx;
}
