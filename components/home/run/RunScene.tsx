"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas, damp, type PointerRef, type ProgressRef } from "@/components/three/shared";
import { buildRun } from "./run";

function Run({ progress, pointer, low, light }: { progress: ProgressRef; pointer: PointerRef; low: boolean; light: boolean }) {
  const { gl, scene } = useThree();
  const run = useMemo(() => buildRun(gl, low, light), [gl, low, light]);
  const at = useRef(-1);
  const hand = useRef({ x: 0, y: 0 });

  useEffect(() => run.enter(scene), [scene, run]);

  useFrame((state, dt) => {
    const step = Math.min(0.05, dt), want = progress.current ?? 0;
    // it follows the scroll at its own pace; after a jump it is simply there
    at.current = at.current < 0 || Math.abs(want - at.current) > 1.6 ? want : damp(at.current, want, 3.4, step);
    hand.current.x = damp(hand.current.x, pointer.current?.x ?? 0, 2.4, step);
    hand.current.y = damp(hand.current.y, pointer.current?.y ?? 0, 2.4, step);
    run.step(at.current, step, state.clock.elapsedTime, state.camera as THREE.PerspectiveCamera, hand.current);
  });

  return <primitive object={run.group} />;
}

export default function RunScene({ progress, pointer, active, low, light }: { progress: ProgressRef; pointer: PointerRef; active: boolean; low: boolean; light: boolean }) {
  return (
    <SceneCanvas
      active={active}
      reduced={false}
      low={low}
      fine
      className="absolute inset-0"
      camera={{ position: [3.4, 6.2, 21], fov: 30 }}
      tone={THREE.NeutralToneMapping}
      label="A ball run. Loose balls fall through a board of pegs and settle into one clear shape. A red ball leaves it along a plan that is drawn just ahead of it, then rolls down a helix whose blocks snap into place in time, and at last many more of them grow around the first."
    >
      <Run progress={progress} pointer={pointer} low={low} light={light} />
    </SceneCanvas>
  );
}
