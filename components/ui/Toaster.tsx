"use client";

import { useEffect, useState } from "react";

type Toast = { id: number; text: string; leaving?: boolean };
const EVENT = "vl-toast";
let seq = 0;

/** Show a short confirmation in the toast stack. */
export function toast(text: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: text }));
}

/**
 * Toast stack: new messages arrive at the front; earlier ones step back, smaller and fainter,
 * then leave on their own. At most three are kept. Announced politely to screen readers.
 */
export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);

  useEffect(() => {
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };
    const onToast = (e: Event) => {
      const id = ++seq;
      const text = (e as CustomEvent<string>).detail;
      setItems((list) => [...list, { id, text }].slice(-3));
      later(() => setItems((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t))), 3200);
      later(() => setItems((list) => list.filter((t) => t.id !== id)), 3650);
    };
    // a page that is open goes on working without a connection; a new one can't be opened
    const gone = () => toast("You are offline. This page still works.");
    const back = () => toast("You are back online.");
    window.addEventListener(EVENT, onToast);
    window.addEventListener("offline", gone);
    window.addEventListener("online", back);
    return () => {
      window.removeEventListener(EVENT, onToast);
      window.removeEventListener("offline", gone);
      window.removeEventListener("online", back);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return (
    <div className="toaster" role="status" aria-live="polite">
      {items.map((t, i) => (
        <div key={t.id} className="toast" data-leaving={t.leaving || undefined} style={{ ["--n" as string]: items.length - 1 - i }}>
          <span className="size-2 shrink-0 bg-accent" aria-hidden />
          {t.text}
        </div>
      ))}
    </div>
  );
}

/** Email address with a copy button that confirms through the toast stack. */
export function CopyEmail({ email, className = "" }: { email: string; className?: string }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      toast("Email address copied");
    } catch {
      toast(`Copy failed. Write to ${email}`);
    }
  };
  return (
    <button type="button" onClick={copy} className={`label border border-line-2 px-2 py-1 transition-colors hover:border-fg hover:text-fg ${className}`}>
      Copy
    </button>
  );
}
