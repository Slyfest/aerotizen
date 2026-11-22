import { useEffect, useRef, useState } from "preact/hooks";

import type { SettingsSnapshot } from "../../../contracts/preferences";
import type { QuickConnectState } from "../../../platform/tizen/createJellyfinQuickConnect";
import { newDeviceId } from "../../../platform/tizen/createJellyfinQuickConnect";
import { useTranslation } from "../../../shared/i18n/useTranslation";
import { SettingsControl } from "../../components/SettingsControl/SettingsControl";
import { SettingsHint } from "../../components/SettingsHint/SettingsHint";
import { SettingsTextInput } from "../../components/SettingsTextInput/SettingsTextInput";
import { useSettingsEnvironment } from "../../hooks/useSettingsEnvironment";
import type { SettingsActions } from "../../types";

import styles from "./ContinueWatchingSettings.module.css";

const FAILURES = {
  disabled: "continue.jellyfinDisabled",
  expired: "continue.jellyfinExpired",
  rejected: "continue.jellyfinRejected",
  unreachable: "continue.jellyfinUnreachable",
} as const;

interface Props {
  actions: SettingsActions;
  active: boolean;
  settings: SettingsSnapshot;
}

// Litefin's and Moonfin's Continue Watching comes from Jellyfin. The user types only the server address; Quick
// Connect shows a code they approve in Jellyfin on another device, so no key or password is typed.
export const JellyfinSignIn = ({ settings, actions, active }: Props) => {
  const { t } = useTranslation();
  const { services } = useSettingsEnvironment();
  const [state, setState] = useState<QuickConnectState | null>(null);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const signedIn = !!settings.jellyfinToken && !!settings.jellyfinUserId;
  const hasServer = !!settings.jellyfinServer.trim();

  const start = () => {
    if (!hasServer) {
      return;
    }
    stop.current?.();
    let deviceId = settings.jellyfinDeviceId;
    if (!deviceId) {
      deviceId = newDeviceId();
      actions.setJellyfin({ jellyfinDeviceId: deviceId });
    }
    stop.current = services.startJellyfinSignIn(settings.jellyfinServer, deviceId, (next) => {
      if (next.kind === "signedIn") {
        stop.current = null;
        setState(null);
        actions.setJellyfin({
          jellyfinToken: next.token,
          jellyfinUserId: next.userId,
          jellyfinUserName: next.userName,
        });
        return;
      }
      setState(next);
    });
  };
  const cancel = () => {
    stop.current?.();
    stop.current = null;
    setState(null);
  };
  const signOut = () => actions.setJellyfin({ jellyfinToken: "", jellyfinUserId: "", jellyfinUserName: "" });

  const busy = state?.kind === "starting" || state?.kind === "waiting";
  return (
    <div class={styles.jellyfin}>
      <SettingsHint>{t("continue.jellyfinHint")}</SettingsHint>
      <SettingsTextInput
        focusKey="jellyfin:server"
        active={active && !busy}
        value={settings.jellyfinServer}
        maxLength={300}
        placeholder="192.168.1.20:8096"
        label={t("continue.jellyfinServer")}
        prefix={t("continue.jellyfinServer")}
        onCommit={(jellyfinServer) => actions.setJellyfin({ jellyfinServer })}
      />
      {state?.kind === "waiting" && (
        <div class={styles.code} role="status">
          {/* One box per character, so no digit can be squeezed or clipped by the TV's text layout. */}
          <div class={styles.codeValue} aria-label={state.code.split("").join(" ")}>
            {state.code.split("").map((character, index) => (
              <span key={index} class={styles.codeDigit}>
                {character}
              </span>
            ))}
          </div>
          <SettingsHint>{t("continue.jellyfinCodeHint")}</SettingsHint>
        </div>
      )}
      {state?.kind === "starting" && (
        <div class={styles.status}>
          <SettingsHint role="status">{t("continue.jellyfinStarting")}</SettingsHint>
        </div>
      )}
      {state?.kind === "failed" && (
        <div class={styles.status}>
          <SettingsHint role="alert">
            {t(FAILURES[state.reason])} ({state.detail})
          </SettingsHint>
        </div>
      )}
      {!busy && signedIn && (
        <div class={styles.status}>
          <SettingsHint>
            {t("continue.jellyfinSignedIn", { name: settings.jellyfinUserName || "Jellyfin" })}
          </SettingsHint>
        </div>
      )}
      {!busy && !hasServer && (
        <div class={styles.status}>
          <SettingsHint>{t("continue.jellyfinNeedsServer")}</SettingsHint>
        </div>
      )}
      <div class={styles.actions}>
        {busy ? (
          <SettingsControl class={styles.action} focusKey="jellyfin:cancel" role="button" onClick={cancel}>
            {t("common.cancel")}
          </SettingsControl>
        ) : (
          <>
            {signedIn ? (
              <SettingsControl class={styles.action} focusKey="jellyfin:sign-out" role="button" onClick={signOut}>
                {t("continue.jellyfinSignOut")}
              </SettingsControl>
            ) : (
              <SettingsControl
                class={styles.action}
                focusKey="jellyfin:sign-in"
                role="button"
                aria-disabled={!hasServer}
                data-disabled={hasServer ? undefined : "true"}
                onClick={start}
              >
                {t("continue.jellyfinSignIn")}
              </SettingsControl>
            )}
          </>
        )}
      </div>
    </div>
  );
};
