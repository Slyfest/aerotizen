import { useEffect, useMemo, useRef, useState } from "preact/hooks";

import { auroraAppFor, auroraRoomTint } from "../../../shared/components/AuroraIcon/auroraApps";
import { useStore, useStoreSelector } from "../../../shared/hooks/useStore";
import type { HomeEnvironment } from "../../types";

import styles from "./AuroraRoomTint.module.css";

// The glow is drawn into a canvas at a quarter of the screen size and stretched by the GPU. A soft
// glow looks the same, and a colour change redraws 480 by 270 pixels instead of a whole screen
// (CSS gradients get re-rendered at full screen size whatever their scale).
const SCALE = 4;
const WIDTH = 1920 / SCALE;
const HEIGHT = 1080 / SCALE;

// Two soft ellipses, as in the design: [centre x, centre y, radius x, radius y, strength], in screen pixels.
const GLOWS = [
  [1632, 1080, 1200, 700, 0.16],
  [537.6, 194.4, 1500, 900, 0.3],
] as const;

const paint = (canvas: HTMLCanvasElement | null, rgb: string | null) => {
  const context = canvas?.getContext("2d");
  if (!context) {
    return;
  }
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, WIDTH, HEIGHT);
  if (!rgb) {
    return;
  }
  for (const [x, y, radiusX, radiusY, strength] of GLOWS) {
    // A unit circle stretched into the ellipse, so one radial gradient draws it.
    context.setTransform(radiusX / SCALE, 0, 0, radiusY / SCALE, x / SCALE, y / SCALE);
    const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, "rgba(" + rgb + ", " + strength + ")");
    gradient.addColorStop(0.7, "rgba(" + rgb + ", 0)");
    context.fillStyle = gradient;
    context.fillRect(-x / radiusX, -y / radiusY, 1920 / radiusX, 1080 / radiusY);
  }
};

interface Layers {
  readonly a: string | null;
  readonly b: string | null;
  readonly front: "a" | "b";
}

// Aurora only: the room takes on the focused app's colour. The new colour is drawn on the hidden
// canvas, then the two cross-fade with opacity alone, which the TV does cheaply. Focus anywhere but
// an app tile lets the colour fade away.
export const AuroraRoomTint = ({ env }: { env: HomeEnvironment }) => {
  const selected = useStoreSelector(env.state, (state) => (state.active ? state.selected : ""));
  const { apps } = useStore(env.inventory);
  const tint = useMemo(() => {
    if (!selected.startsWith("app:")) {
      return null;
    }
    const installed = apps.find((app) => app.id === selected.slice(4));
    const aurora = installed ? auroraAppFor(env.describe(installed).title) : undefined;
    return aurora ? auroraRoomTint(aurora) : null;
  }, [env, apps, selected]);

  const [layers, setLayers] = useState<Layers>({ a: null, b: null, front: "a" });
  useEffect(() => {
    setLayers((current) => {
      const shown = current[current.front];
      if (tint === shown) {
        return current;
      }
      if (tint === null) {
        // Nothing to paint: the shown layer simply fades out (see visible below) and keeps its colour.
        return current;
      }
      const back = current.front === "a" ? "b" : "a";
      return { ...current, [back]: tint, front: back };
    });
  }, [tint]);

  const canvasA = useRef<HTMLCanvasElement>(null);
  const canvasB = useRef<HTMLCanvasElement>(null);
  useEffect(() => paint(canvasA.current, layers.a), [layers.a]);
  useEffect(() => paint(canvasB.current, layers.b), [layers.b]);

  // With no tint both layers are hidden: the front one shows only while it holds the current colour.
  const visible = (name: "a" | "b") => tint !== null && layers.front === name && layers[name] === tint;
  return (
    <div class={styles.room} aria-hidden="true">
      <canvas
        ref={canvasA}
        class={styles.layer}
        width={WIDTH}
        height={HEIGHT}
        style={{ opacity: visible("a") ? 1 : 0 }}
      />
      <canvas
        ref={canvasB}
        class={styles.layer}
        width={WIDTH}
        height={HEIGHT}
        style={{ opacity: visible("b") ? 1 : 0 }}
      />
    </div>
  );
};
