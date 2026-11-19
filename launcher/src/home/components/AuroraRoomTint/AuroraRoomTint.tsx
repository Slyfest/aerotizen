import { useEffect, useMemo, useState } from "preact/hooks";

import { auroraAppFor, auroraRoomTint } from "../../../shared/components/AuroraIcon/auroraApps";
import { useStore, useStoreSelector } from "../../../shared/hooks/useStore";
import type { HomeEnvironment } from "../../types";

import styles from "./AuroraRoomTint.module.css";

const glow = (rgb: string) =>
  "radial-gradient(1500px 900px at 28% 18%, rgba(" +
  rgb +
  ", 0.3), rgba(" +
  rgb +
  ", 0) 70%), radial-gradient(1200px 700px at 85% 100%, rgba(" +
  rgb +
  ", 0.16), rgba(" +
  rgb +
  ", 0) 70%)";

interface Layers {
  readonly a: string | null;
  readonly b: string | null;
  readonly front: "a" | "b";
}

// Aurora only: the room takes on the focused app's colour. Gradients cannot animate, so two layers
// take turns: the new colour is painted on the hidden one, then they cross-fade with opacity alone,
// which the TV does cheaply. Focus anywhere but an app tile lets the colour fade away.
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
        return { ...current, [current.front]: null };
      }
      const back = current.front === "a" ? "b" : "a";
      return { ...current, [back]: tint, front: back };
    });
  }, [tint]);

  return (
    <div class={styles.room} aria-hidden="true">
      {(["a", "b"] as const).map((name) => {
        const colour = layers[name];
        return (
          <div
            key={name}
            class={styles.layer}
            style={{
              background: colour ? glow(colour) : "none",
              opacity: layers.front === name && colour ? 1 : 0,
            }}
          />
        );
      })}
    </div>
  );
};
