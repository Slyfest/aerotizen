import type { UiSound, UiSoundContext, UiSounds } from "./uiSounds";
import { createUiSounds } from "./uiSounds";

// Navigation sounds belong to the Aurora theme for now; every other theme stays silent.
const SOUND_THEMES = new Set(["aurora"]);
const VOLUME = 0.5;

let sounds: UiSounds | undefined;

export const playNavigationSound = (sound: UiSound, where?: UiSoundContext) => {
  if (typeof window === "undefined" || !SOUND_THEMES.has(window.document.body?.getAttribute("data-theme") || "")) {
    return;
  }
  if (!sounds) {
    sounds = createUiSounds(window, { enabled: true, volume: VOLUME });
  }
  sounds.play(sound, where);
};
