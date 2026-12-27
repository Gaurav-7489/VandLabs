"use client";

/** Draws the two front faces (opening.ts) on the page's story (Front.tsx). */

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { SceneCanvas, type PointerRef } from "@/components/three/shared";
import { buildOpening, type Touch } from "./opening";
import type { Story } from "./story";

type Props = {
  story: Story;
  pointer: PointerRef;
  touch: RefObject<Touch>;
  /** the question, laid out by the page; the red one goes where it is */
  card: RefObject<HTMLElement | null>;
  low: boolean;
  tall: boolean;
  onTurn: (letter: number) => void;
  onPoint: (letter: number) => void;
  onReady: () => void;
};

function Opening({ story, pointer, touch, card, low, tall, onTurn, onPoint, onReady }: Props) {
  const { gl, camera, size } = useThree();
  const [site, phones] = useTexture(["/images/front/site.webp", "/images/front/phones.webp"], (all) => {
    for (const t of all) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = low ? 4 : 8; }
  });
  const opening = useMemo(() => buildOpening(gl, { site, phones }, { low, tall }), [gl, site, phones, low, tall]);
  useEffect(() => () => opening.dispose(), [opening]);
  useLayoutEffect(() => {
    camera.layers.enable(1);
    opening.fit(size.width, size.height);
  }, [opening, camera, size]);
  const told = useRef({ turn: -1, hand: -1, ready: false });

  useFrame((state, dt) => {
    const asks = story.card > 0.001, was = told.current;
    opening.frame(state.camera as THREE.PerspectiveCamera, {
      story, dt, width: state.size.width, height: state.size.height, pointer: pointer.current, touch: touch.current,
      card: asks && card.current ? card.current.getBoundingClientRect() : null, frame: asks ? state.gl.domElement.getBoundingClientRect() : null,
    });
    if (opening.turn() !== was.turn) onTurn((was.turn = opening.turn()));
    if (opening.hand() !== was.hand) onPoint((was.hand = opening.hand()));
    if (!was.ready && opening.ready()) { was.ready = true; onReady(); }
  });

  return <primitive object={opening.root} />;
}

export default function FrontScene({ active, onGone, ...props }: Props & { active: boolean; onGone: () => void }) {
  return (
    <SceneCanvas
      active={active}
      onGone={onGone}
      reduced={false}
      low={props.low}
      shadows={!props.low}
      className="absolute inset-0"
      camera={{ position: [0, 1.75, 9], fov: 40 }}
      tone={THREE.NeutralToneMapping}
      label="The word Studio, made of six things the studio builds: a red sign, a stack of paper, a website, a dial, a phone and a ring of running code. A red ball wakes them up and leads through the ring. There, thousands of loose records come together as the word Intelligence, a person approves one of them, and all of them fall and become the city of Newark."
    >
      <Suspense fallback={null}>
        <Opening key={props.tall ? "tall" : "wide"} {...props} />
      </Suspense>
    </SceneCanvas>
  );
}
