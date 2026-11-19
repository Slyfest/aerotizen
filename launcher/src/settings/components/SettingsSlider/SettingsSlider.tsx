import { ChevronLeft, ChevronRight } from "lucide-preact";

import { useTranslation } from "../../../shared/i18n/useTranslation";
import { playNavigationSound } from "../../../sounds/navigationSounds";
import { SettingsControl } from "../SettingsControl/SettingsControl";

import styles from "./SettingsSlider.module.css";
import { SliderStepButton } from "./SliderStepButton";
import type { SliderInputOptions } from "./useSliderInput";
import { useSliderInput } from "./useSliderInput";

interface Props extends SliderInputOptions {
  ariaLabel?: string;
  background?: string;
  compact?: boolean;
  inline?: boolean;
  label: string;
  max: number;
  min?: number;
  unit: string;
  value: number;
}

export const SettingsSlider = ({
  accelerate,
  active,
  ariaLabel,
  background,
  compact = false,
  focusKey,
  label,
  inline = false,
  max,
  min = 0,
  onAdjust,
  unit,
  value,
}: Props) => {
  const { t } = useTranslation();
  const percent = max > min ? ((value - min) / (max - min)) * 100 : 0;
  // Each step ticks on a note that rises with the value; pushing past either end bumps.
  const adjust = (steps: number) => {
    const atEnd = (steps < 0 && value <= min) || (steps > 0 && value >= max);
    const fraction = Math.max(0, Math.min(1, percent / 100 + (steps > 0 ? 0.05 : -0.05)));
    playNavigationSound(atEnd ? "edge" : "move", { row: "apps", step: Math.round(fraction * 9), position: fraction });
    onAdjust(steps);
  };
  const adjustWithPointer = useSliderInput({
    accelerate,
    active,
    focusKey,
    onAdjust: adjust,
  });
  const accessibleLabel = ariaLabel ?? label;
  return (
    <SettingsControl
      class={styles.control}
      data-compact={compact ? "true" : undefined}
      data-inline={inline ? "true" : undefined}
      data-settings-focus-owner={inline ? "control" : undefined}
      focusKey={focusKey}
      role="slider"
      aria-label={accessibleLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={value + unit}
    >
      {!inline && (
        <div class={styles.label}>
          <span>{label}</span>
          <span>
            {value}
            {unit}
          </span>
        </div>
      )}
      <div class={styles.adjustment}>
        <SliderStepButton
          direction={-1}
          icon={ChevronLeft}
          label={t("common.decrease", { name: accessibleLabel })}
          onAdjust={adjustWithPointer}
        />
        <div class={styles.track} style={{ background }} aria-hidden="true">
          <span class={styles.thumb} style={{ left: percent + "%" }} />
        </div>
        <SliderStepButton
          direction={1}
          icon={ChevronRight}
          label={t("common.increase", { name: accessibleLabel })}
          onAdjust={adjustWithPointer}
        />
      </div>
      {inline && (
        <span class={styles.value}>
          {value}
          {unit}
        </span>
      )}
    </SettingsControl>
  );
};
