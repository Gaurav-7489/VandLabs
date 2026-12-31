"use client";

import { useEffect, useRef, useState } from "react";
import { ahead, Part } from "@/components/ui/Part";
import { toast } from "@/components/ui/Toaster";
import styles from "./SearchButton.module.css";

const getSearch = () => import("./Search").then((m) => m.Search);

/**
 * Opens the search, also with "/" or Ctrl/⌘ K. This button is all that every page carries of it: the search
 * itself is fetched when a pointer or the focus comes near.
 */
export function SearchButton({ tabIndex, onOpen }: { tabIndex?: number; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const lost = () => {
    setOpen(false);
    toast("The search didn’t load. Please check your connection.");
  };
  const start = () => {
    onOpen?.();
    setOpen(true);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- somebody pressed it before this script was here
    if (window.__vlSearch === "asked") setOpen(true);
    window.__vlSearch = "ready";
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as Element | null)?.closest?.("input, textarea, select, [contenteditable]");
      const asked = (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey);
      // a window that is already open keeps the screen
      if (!asked || document.querySelector("dialog[open]")) return;
      e.preventDefault();
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button ref={button} type="button" data-search tabIndex={tabIndex} aria-label="Search" aria-haspopup="dialog" aria-keyshortcuts="/ Control+K Meta+K" className={styles.button} data-open={open ? "" : undefined} onPointerEnter={() => ahead(getSearch)} onFocus={() => ahead(getSearch)} onClick={start}>
        <svg viewBox="0 0 20 20" aria-hidden>
          <path d="M12.6 12.6 17 17" />
          <circle cx="8.6" cy="8.6" r="5.4" />
          <circle cx="8.6" cy="8.6" r="2.1" className={styles.dot} />
        </svg>
      </button>
      {open ? <Part get={getSearch} wanted onFail={lost} props={{ from: button, onClose: () => setOpen(false) }} /> : null}
    </>
  );
}
