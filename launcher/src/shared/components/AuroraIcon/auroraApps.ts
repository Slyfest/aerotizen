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
  readonly glyph: string;
  /** The app's colour as an OKLCH hue in degrees; lightness and strength are shared by every app. */
  readonly hue: number;
  /** Shorter name for the tile when the installed title is long, e.g. "Web Video Caster Receiver". */
  readonly label?: string;
  /** Root note in Hz for the open/back sounds. */
  readonly note: number;
}

const app = (glyph: string, hue: number, note: number, label?: string): AuroraApp => ({ glyph, hue, note, label });

// Keys are app titles lower-cased with everything but letters and digits removed.
const APPS: Readonly<Record<string, AuroraApp>> = {
  youtube: app("video", 25, 523.25),
  spotify: app("bars", 150, 587.33),
  webvideocaster: app("cast", 72, 659.25, "Web Video Caster"),
  moonfin: app("library", 305, 783.99),
  // Litefin replaced Moonfin on this TV, so it keeps Moonfin's library glyph and violet.
  litefin: app("library", 305, 783.99),
  moonlight: app("controller", 262, 880),
  jellyfin: app("server", 290, 783.99),
  internet: app("globe", 230, 523.25),
  browser: app("globe", 230, 523.25),
  steamlink: app("link", 245, 659.25),
  twitch: app("live", 300, 587.33),
  plex: app("reel", 80, 698.46),
  gallery: app("image", 220, 659.25),
  smartthings: app("home", 205, 587.33),
  music: app("note", 350, 880),
};

// One colour rule for every app. Colours are picked in OKLCH, where equal lightness looks equally
// bright to the eye whatever the hue, so no app shouts louder than another and none needs hand tuning.
// STRENGTH is the one knob to tune on the TV: it sets how colourful every app's colour is.
const STRENGTH = 0.12;

// Yellow and orange only look like themselves when light; at the lightness that suits blue or violet
// they turn brown. So lightness rises smoothly as the hue nears yellow (about 95°).
const warmLift = (hue: number) => {
  const distance = Math.abs(((((hue - 95) % 360) + 540) % 360) - 180);
  return 0.17 * Math.exp(-Math.pow(distance / 38, 2));
};

// OKLCH to sRGB, written as "r, g, b" for rgba(): the format your TV has shown correctly.
const channels = (lightness: number, hue: number, strength = STRENGTH) => {
  const L = lightness + warmLift(hue);
  const a = strength * Math.cos((hue * Math.PI) / 180);
  const b = strength * Math.sin((hue * Math.PI) / 180);
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707612701 * s,
  ]
    .map((value) => {
      const linear = Math.max(0, Math.min(1, value));
      const encoded = linear <= 0.0031308 ? 12.92 * linear : 1.055 * Math.pow(linear, 1 / 2.4) - 0.055;
      return Math.round(encoded * 255);
    })
    .join(", ");
};

/** Every resting tile is the same quiet neutral glass, so the grid stays calm. */
export const auroraRestBackground = () => "rgba(255, 255, 255, 0.07)";

/** The focused tile takes a wash of its app's colour. */
export const auroraFocusBackground = (app: AuroraApp) =>
  "linear-gradient(160deg, rgba(" +
  channels(0.6, app.hue) +
  ", 0.62), rgba(" +
  channels(0.5, app.hue + 12) +
  ", 0.42))";

/** The colour the room takes on while this app is focused, "r, g, b". */
export const auroraRoomTint = (app: AuroraApp) => channels(0.5, app.hue);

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
