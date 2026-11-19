import type { AuroraApp } from "./auroraApps";
import { AURORA_GLYPHS, auroraFocusBackground, auroraRestBackground } from "./auroraApps";
import styles from "./AuroraIcon.module.css";

// Shown instead of the app's artwork only while the Aurora theme is active (see AuroraIcon.module.css).
// Badges (Continue Watching) are small, so they show the icon alone, without the name.
export const AuroraIcon = ({ app, title, badge = false }: { app: AuroraApp; title: string; badge?: boolean }) => (
  <div
    class={styles.tile + (badge ? " " + styles.badge : "")}
    data-aurora-tile
    aria-hidden="true"
    style={{ background: auroraRestBackground(app) }}
  >
    {/* The brighter focus colours sit on top and fade in when the tile is focused. If a TV ever
        fails to show this layer, tiles simply stay calm instead of all looking focused. */}
    <div class={styles.focus} style={{ background: auroraFocusBackground(app) }} />
    <svg
      class={styles.glyph}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      stroke-width="4"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      {(AURORA_GLYPHS[app.glyph] || []).map(([Tag, attrs], index) => (
        <Tag key={index} {...attrs} />
      ))}
    </svg>
    {/* Our icons describe what an app does, so the name says which app it is. */}
    {badge ? null : <span class={styles.label}>{app.label || title.split(" - ")[0]}</span>}
  </div>
);
