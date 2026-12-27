"use client";

import { createElement, useEffect, useRef, useState, type ComponentType } from "react";

type Get<P> = () => Promise<ComponentType<P>>;

/** the parts that have arrived during this visit */
const here = new Map<unknown, unknown>();

/** Fetches a part before it is asked for. If that fails, nobody has to know yet. */
export function ahead<P>(get: Get<P>) {
  if (!here.has(get)) get().then((is) => { here.set(get, is); }, () => {});
}

/**
 * A part of the page whose code is only fetched when it is wanted: the menus, the search, the question about
 * cookies. If the code does not arrive (no connection, or the site was updated since the page was opened), the
 * page stays as it is and `onFail` can say so; wanting it again asks again. next/dynamic would hand the whole
 * page to app/error.tsx instead.
 */
export function Part<P extends object>({ get, wanted, onFail, props }: { get: Get<P>; wanted: boolean; onFail?: () => void; props: P }) {
  const [part, setPart] = useState(() => (here.has(get) ? { is: here.get(get) as ComponentType<P> } : null));
  const fail = useRef(onFail);
  useEffect(() => { fail.current = onFail; });
  useEffect(() => {
    if (!wanted || part) return;
    let on = true;
    get().then((is) => { here.set(get, is); if (on) setPart({ is }); }, () => { if (on) fail.current?.(); });
    return () => { on = false; };
  }, [get, wanted, part]);
  return part ? createElement(part.is, props) : null;
}
