import type { UiSound, UiSoundContext, UiSounds } from "./uiSounds";
import { createUiSounds } from "./uiSounds";

// Navigation sounds belong to the Aurora theme for now; every other theme stays silent.
const SOUND_THEMES = new Set(["aurora"]);
const VOLUME = 0.5;

let sounds: UiSounds | undefined;
// Set when a greeting was due but the TV did not allow sound yet; the next key press plays it.
let greetingOwed = false;

const player = () => {
  if (typeof window === "undefined" || !SOUND_THEMES.has(window.document.body?.getAttribute("data-theme") || "")) {
    return undefined;
  }
  if (!sounds) {
    sounds = createUiSounds(window, { enabled: true, volume: VOLUME });
  }
  return sounds;
};

export const playNavigationSound = (sound: UiSound, where?: UiSoundContext) => {
  const current = player();
  if (!current) {
    return;
  }
  if (greetingOwed) {
    // The first press after the TV turned on greets instead of ticking.
    greetingOwed = false;
    current.play("startup");
    return;
  }
  current.play(sound, where);
};

// Plays the greeting now if the TV allows sound, otherwise saves it for the first key press.
export const greet = () => {
  const current = player();
  if (!current) {
    return;
  }
  if (current.canPlay()) {
    greetingOwed = false;
    current.play("startup");
  } else {
    greetingOwed = true;
  }
};
