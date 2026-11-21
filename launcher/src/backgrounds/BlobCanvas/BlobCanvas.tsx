import { useEffect, useRef } from "preact/hooks";

import styles from "./BlobCanvas.module.css";

// A moving blob is drawn once into a small canvas that the GPU stretches and moves. A CSS gradient
// on a moving, scaling layer keeps being re-rendered at full size as it drifts; a canvas is a plain
// texture, so it never is. A soft gradient upscaled from a quarter size looks the same.
const BLOB_SCALE = 4;

export const BlobCanvas = ({ color, size }: { color: string; size: number }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const pixels = Math.round(size / BLOB_SCALE);
  useEffect(() => {
    const context = ref.current?.getContext("2d");
    if (!context) {
      return;
    }
    // Fade to the same colour at zero alpha, as CSS does (it blends premultiplied), so the edge
    // never darkens towards grey.
    const clear = color.replace(/,\s*[\d.]+\s*\)$/, ", 0)");
    const radius = pixels / 2;
    const gradient = context.createRadialGradient(radius, radius, 0, radius, radius, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, clear);
    context.clearRect(0, 0, pixels, pixels);
    context.fillStyle = gradient;
    context.fillRect(0, 0, pixels, pixels);
  }, [color, pixels]);
  return <canvas ref={ref} class={styles.paint} width={pixels} height={pixels} />;
};
