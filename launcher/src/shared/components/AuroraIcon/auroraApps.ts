// Aurora's own line icons (64 × 64 grid, round 4 px strokes). Original artwork, not app logos.
type Element = readonly ["path" | "circle" | "rect", Readonly<Record<string, string>>];

export const AURORA_GLYPHS: Readonly<Record<string, readonly Element[]>> = {
  video: [
    [
      "rect",
      {
        x: "8",
        y: "18",
        width: "34",
        height: "28",
        rx: "6",
      },
    ],
    [
      "path",
      {
        d: "M42 28l14-8v24l-14-8z",
      },
    ],
  ],
  bars: [
    [
      "path",
      {
        d: "M14 28v8M23 20v24M32 12v40M41 22v20M50 28v8",
      },
    ],
  ],
  controller: [
    [
      "path",
      {
        d: "M20 22h24a12 12 0 0 1 11.6 9l3 11a6 6 0 0 1-10.4 5.4L44 42H20l-4.2 5.4A6 6 0 0 1 5.4 42l3-11A12 12 0 0 1 20 22z",
      },
    ],
    [
      "path",
      {
        d: "M20 30v8M16 34h8",
      },
    ],
    [
      "path",
      {
        d: "M42 31h0.01M47 36h0.01",
      },
    ],
  ],
  library: [
    [
      "rect",
      {
        x: "10",
        y: "22",
        width: "36",
        height: "30",
        rx: "5",
      },
    ],
    [
      "path",
      {
        d: "M18 14h30a6 6 0 0 1 6 6v24",
      },
    ],
    [
      "path",
      {
        d: "M24 31l10 6-10 6z",
      },
    ],
  ],
  cast: [
    [
      "rect",
      {
        x: "10",
        y: "14",
        width: "18",
        height: "34",
        rx: "4",
      },
    ],
    [
      "path",
      {
        d: "M17 42h4",
      },
    ],
    [
      "path",
      {
        d: "M34 31h18",
      },
    ],
    [
      "path",
      {
        d: "M45 24l7 7-7 7",
      },
    ],
  ],
  globe: [
    [
      "circle",
      {
        cx: "32",
        cy: "32",
        r: "22",
      },
    ],
    [
      "path",
      {
        d: "M10 32h44",
      },
    ],
    [
      "path",
      {
        d: "M32 10c7 7 7 37 0 44c-7-7-7-37 0-44z",
      },
    ],
  ],
  server: [
    [
      "rect",
      {
        x: "12",
        y: "12",
        width: "40",
        height: "16",
        rx: "4",
      },
    ],
    [
      "rect",
      {
        x: "12",
        y: "36",
        width: "40",
        height: "16",
        rx: "4",
      },
    ],
    [
      "path",
      {
        d: "M20 20h4M20 44h4",
      },
    ],
  ],
  link: [
    [
      "path",
      {
        d: "M27 37l10-10",
      },
    ],
    [
      "path",
      {
        d: "M22 30l-5 5a8 8 0 0 0 11 11l5-5",
      },
    ],
    [
      "path",
      {
        d: "M42 34l5-5a8 8 0 0 0-11-11l-5 5",
      },
    ],
  ],
  live: [
    [
      "circle",
      {
        cx: "32",
        cy: "32",
        r: "5",
      },
    ],
    [
      "path",
      {
        d: "M21 21a16 16 0 0 0 0 22M43 21a16 16 0 0 1 0 22M14 14a26 26 0 0 0 0 36M50 14a26 26 0 0 1 0 36",
      },
    ],
  ],
  tv: [
    [
      "rect",
      {
        x: "8",
        y: "12",
        width: "48",
        height: "32",
        rx: "6",
      },
    ],
    [
      "path",
      {
        d: "M24 54h16M32 44v10",
      },
    ],
  ],
  sparkle: [
    [
      "path",
      {
        d: "M32 8c2 13 11 22 24 24-13 2-22 11-24 24-2-13-11-22-24-24 13-2 22-11 24-24z",
      },
    ],
  ],
  reel: [
    [
      "circle",
      {
        cx: "32",
        cy: "32",
        r: "22",
      },
    ],
    [
      "circle",
      {
        cx: "32",
        cy: "32",
        r: "3",
      },
    ],
    [
      "circle",
      {
        cx: "32",
        cy: "19",
        r: "4",
      },
    ],
    [
      "circle",
      {
        cx: "32",
        cy: "45",
        r: "4",
      },
    ],
    [
      "circle",
      {
        cx: "19",
        cy: "32",
        r: "4",
      },
    ],
    [
      "circle",
      {
        cx: "45",
        cy: "32",
        r: "4",
      },
    ],
  ],
  tower: [
    [
      "path",
      {
        d: "M32 30v24M24 54h16",
      },
    ],
    [
      "circle",
      {
        cx: "32",
        cy: "25",
        r: "4",
      },
    ],
    [
      "path",
      {
        d: "M23 16a13 13 0 0 0 0 18M41 16a13 13 0 0 1 0 18",
      },
    ],
  ],
  clapper: [
    [
      "path",
      {
        d: "M10 28h44v20a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z",
      },
    ],
    [
      "path",
      {
        d: "M10 28l2-10a4 4 0 0 1 4.6-3.2l35 6.2",
      },
    ],
    [
      "path",
      {
        d: "M24 15l-4 12M36 17l-4 11M48 19l-3 9",
      },
    ],
  ],
  image: [
    [
      "rect",
      {
        x: "8",
        y: "12",
        width: "48",
        height: "40",
        rx: "6",
      },
    ],
    [
      "circle",
      {
        cx: "22",
        cy: "25",
        r: "4",
      },
    ],
    [
      "path",
      {
        d: "M8 44l14-12 12 10 8-6 14 12",
      },
    ],
  ],
  home: [
    [
      "path",
      {
        d: "M10 30L32 12l22 18",
      },
    ],
    [
      "path",
      {
        d: "M16 26v24h32V26",
      },
    ],
    [
      "path",
      {
        d: "M27 50V38h10v12",
      },
    ],
  ],
  weather: [
    [
      "circle",
      {
        cx: "24",
        cy: "24",
        r: "8",
      },
    ],
    [
      "path",
      {
        d: "M24 8v4M10 24h4M14 14l3 3M34 14l-3 3",
      },
    ],
    [
      "path",
      {
        d: "M26 50h20a9 9 0 0 0 0-18 13 13 0 0 0-23 4 7 7 0 0 0 3 14z",
      },
    ],
  ],
  note: [
    [
      "path",
      {
        d: "M26 46V14l24-4v32",
      },
    ],
    [
      "circle",
      {
        cx: "20",
        cy: "46",
        r: "6",
      },
    ],
    [
      "circle",
      {
        cx: "44",
        cy: "42",
        r: "6",
      },
    ],
  ],
  sliders: [
    [
      "path",
      {
        d: "M12 20h22M44 20h8M12 44h8M30 44h22",
      },
    ],
    [
      "circle",
      {
        cx: "39",
        cy: "20",
        r: "5",
      },
    ],
    [
      "circle",
      {
        cx: "25",
        cy: "44",
        r: "5",
      },
    ],
  ],
  hdmi: [
    [
      "path",
      {
        d: "M8 24h48v12l-8 8H16l-8-8z",
      },
    ],
    [
      "path",
      {
        d: "M18 33h28",
      },
    ],
  ],
} as const;

export interface AuroraApp {
  /** Two-stop gradient behind the icon. */
  readonly colors: readonly [string, string];
  readonly glyph: string;
  /** Shorter name for the tile when the installed title is long, e.g. "Web Video Caster Receiver". */
  readonly label?: string;
  /** Extra lightness for hues that turn brown when darkened, such as amber. */
  readonly lift?: number;
  /** Root note in Hz for the open/back sounds. */
  readonly note: number;
  /** Extra colour for hues that go dusty when calmed, such as amber. */
  readonly richness?: number;
  /** Focus glow, "r, g, b". */
  readonly tint: string;
}

const app = (
  glyph: string,
  a: string,
  b: string,
  tint: string,
  note: number,
  label?: string,
  lift?: number,
  richness?: number,
): AuroraApp => ({
  glyph,
  colors: [a, b],
  tint,
  note,
  label,
  lift,
  richness,
});

// Keys are app titles lower-cased with everything but letters and digits removed.
const APPS: Readonly<Record<string, AuroraApp>> = {
  youtube: app("video", "#ff7a59", "#d9306b", "255, 90, 90", 523.25),
  spotify: app("bars", "#a8e063", "#1f9e7a", "90, 220, 140", 587.33),
  // Amber goes brown when darkened and dusty pink when calmed, so it gets more of both light and colour.
  webvideocaster: app("cast", "#f4b53a", "#e0952a", "255, 170, 80", 659.25, "Web Video Caster", 1.2, 1.9),
  moonfin: app("library", "#b07cff", "#4f6bff", "170, 120, 255", 783.99),
  moonlight: app("controller", "#5b7cff", "#2b2f8f", "120, 150, 255", 880),
  jellyfin: app("server", "#9a7cff", "#3f4fb8", "150, 120, 255", 783.99),
  internet: app("globe", "#6fc3ff", "#2f6fb8", "160, 190, 230", 523.25),
  browser: app("globe", "#6fc3ff", "#2f6fb8", "160, 190, 230", 523.25),
  steamlink: app("link", "#78aae6", "#2c4f8a", "120, 170, 230", 659.25),
  twitch: app("live", "#aa82ff", "#55309e", "170, 130, 255", 587.33),
  plex: app("reel", "#ffbe50", "#c46a12", "255, 190, 80", 698.46),
  gallery: app("image", "#96d2ff", "#3a78b8", "150, 210, 255", 659.25),
  smartthings: app("home", "#78c8ff", "#2a6fa8", "120, 200, 255", 587.33),
  music: app("note", "#ff82aa", "#b83a6a", "255, 130, 170", 880),
};

// Tile colours are worked out here, so the TV paints plain gradients with no filters or blending.
// Resting tiles keep each colour's hue but are darker and a little calmer; the focused tile is
// close to the original. Working in hue/saturation/lightness keeps oranges amber instead of
// letting them turn khaki or brown, which mixing towards grey did.
const toHsl = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) {
    return [0, 0, l];
  }
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = (r - g) / d + 4;
  if (max === r) {
    h = ((g - b) / d) % 6;
  } else if (max === g) {
    h = (b - r) / d + 2;
  }
  return [(h * 60 + 360) % 360, s, l];
};
// Colours are written as rgb(), the format your TV has shown correctly; hsl() did not apply there.
const tone = (hex: string, lightness: number, saturation: number) => {
  const [h, s0, l0] = toHsl(hex);
  const s = Math.min(1, s0 * saturation);
  const l = Math.min(1, l0 * lightness);
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const sector = Math.floor(h / 60) % 6;
  const [r, g, b] = [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x],
  ][sector];
  return "rgb(" + [r, g, b].map((v) => Math.round((v + m) * 255)).join(", ") + ")";
};
const gradient = (app: AuroraApp, lightness: number, saturation: number) =>
  "linear-gradient(145deg, " +
  tone(app.colors[0], lightness * (app.lift || 1), saturation * (app.richness || 1)) +
  ", " +
  tone(app.colors[1], lightness * (app.lift || 1), saturation * (app.richness || 1)) +
  ")";

// Your TV strengthens mid-tone colours a lot, so both states stay restrained: resting tiles are
// almost neutral with a hint of the app's hue, and focus lifts the tile a step rather than lighting it up.
export const auroraRestBackground = (app: AuroraApp) => gradient(app, 0.4, 0.3);
export const auroraFocusBackground = (app: AuroraApp) => gradient(app, 0.6, 0.5);

const key = (title: string) => title.toLowerCase().replace(/[^a-z0-9]/g, "");

export const auroraAppFor = (title: string | undefined): AuroraApp | undefined => {
  if (!title) {
    return undefined;
  }
  const k = key(title);
  if (APPS[k]) {
    return APPS[k];
  }
  // "Web Video Caster Receiver", "Moonlight Game Streaming" and similar longer titles.
  const prefix = Object.keys(APPS).find((name) => k.startsWith(name));
  return prefix ? APPS[prefix] : undefined;
};
