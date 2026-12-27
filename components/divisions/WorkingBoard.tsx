"use client";

import { useEffect, useRef, useState } from "react";
import { Board } from "@/components/services/software/Tool";
import { onWay } from "@/lib/scene";

/** The board from Custom Software, one step further each time it has come higher up the screen. */
export function WorkingBoard({ className }: { className: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => onWay([box.current!], (_, at) => setStep(Math.max(0, Math.min(3, Math.floor((at - 0.16) / 0.15)))), 0.3), []);
  return <div ref={box} className={className}><Board step={step} /></div>;
}
