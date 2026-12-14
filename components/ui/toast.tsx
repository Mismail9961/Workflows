"use client";

import * as T from "@radix-ui/react-toast";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { StatusDot, type Status } from "./badge";

type ToastItem = { id: number; title: string; description?: string; status?: Status };
const ToastContext = createContext<(t: Omit<ToastItem, "id">) => void>(() => {});

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = useCallback((t: Omit<ToastItem, "id">) => setItems((all) => [...all, { ...t, id: Date.now() + all.length }]), []);
  return (
    <ToastContext.Provider value={push}>
      <T.Provider swipeDirection="right" duration={5000}>
        {children}
        {items.map((t) => (
          <T.Root
            key={t.id}
            onOpenChange={(open) => !open && setItems((all) => all.filter((x) => x.id !== t.id))}
            className="flex items-start gap-3 rounded-lg border bg-background p-4 shadow-lg data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-2"
          >
            <StatusDot status={t.status} className="mt-1.5" />
            <div className="flex-1">
              <T.Title className="text-sm font-medium">{t.title}</T.Title>
              {t.description && <T.Description className="mt-0.5 text-sm text-muted-foreground">{t.description}</T.Description>}
            </div>
            <T.Close className="min-h-touch rounded-sm px-2 text-sm text-muted-foreground hover:text-foreground md:min-h-8" aria-label="Dismiss">Dismiss</T.Close>
          </T.Root>
        ))}
        <T.Viewport className="fixed bottom-4 right-4 z-toast flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 outline-none" />
      </T.Provider>
    </ToastContext.Provider>
  );
}
