import { House, Settings } from "lucide-preact";

import { useStore, useStoreSelector } from "../../../shared/hooks/useStore";
import { useTranslation } from "../../../shared/i18n/useTranslation";
import { Icon } from "../../../shared/icons/Icon/Icon";
import { HeaderStatus } from "../../../status/HeaderStatus/HeaderStatus";
import { NetworkStatus } from "../../../status/NetworkStatus/NetworkStatus";
import { getNetworkLabel } from "../../../status/presentation/network";
import { NETWORK_KEY } from "../../homeControls";
import { clockInPage } from "../../presentation/clockPlace";
import type { HomeEnvironment } from "../../types";
import { HeaderFocusIndicator } from "../HeaderFocusIndicator/HeaderFocusIndicator";
import { HomeControl } from "../HomeControl/HomeControl";

import styles from "./HomeHeader.module.css";

export const HomeHeader = ({ env }: { env: HomeEnvironment }) => {
  const { t } = useTranslation();
  const page = useStoreSelector(env.state, (state) => state.page);
  const active = useStoreSelector(env.state, (state) => state.active);
  const { unread } = useStore(env.updates);
  const settings = useStore(env.settings);
  const network = useStore(env.status.network);
  const settingsTitle = t(unread ? "settings.about.homeNotice" : "common.settings");
  const gear = (
    <HomeControl
      env={env}
      id="gear"
      controlKey="gear"
      className={styles.shortcut}
      preserveSelection
      title={settingsTitle}
    >
      <Icon icon={Settings} />
      {unread && <span class={styles.notice} data-home-update-notice aria-hidden="true" />}
    </HomeControl>
  );
  const tabs = (
    <nav class={styles.tabs} data-header-tabs aria-label={t("home.views")}>
      <HeaderFocusIndicator env={env} group="tabs" theme={settings.theme} />
      <HomeControl
        env={env}
        id="home-tab"
        controlKey="home-tab"
        className={styles.tab}
        title={t("home.home")}
        pressed={page === "home"}
      >
        {t("home.home")}
      </HomeControl>
      <HomeControl
        env={env}
        id="apps-tab"
        controlKey="apps-tab"
        className={styles.tab}
        title={t("home.allApps")}
        pressed={page === "apps"}
      >
        {t("home.allApps")}
      </HomeControl>
    </nav>
  );
  if (settings.theme === "aurora") {
    // Aurora: tabs on the left, status and settings on the right. Samsung Home stays in the
    // Settings sidebar, and the network icon only appears when the TV is offline.
    return (
      <header
        class={styles.header}
        data-home-header
        data-layout="aurora"
        data-expanded={settings.clockLayout === "custom" ? "true" : "false"}
        aria-hidden={!active}
      >
        {tabs}
        <HeaderStatus settings={env.settings} status={env.status} clock={env.runtime.clock} />
        <div class={styles.shortcuts + " " + styles.trailing} data-header-shortcuts>
          <HeaderFocusIndicator env={env} theme={settings.theme} />
          {network.visible && <NetworkStatus status={env.status} onlyWhenOffline />}
          {gear}
        </div>
      </header>
    );
  }
  return (
    <header
      class={styles.header}
      data-home-header
      data-expanded={settings.clockLayout === "custom" ? "true" : "false"}
      data-clock-position={settings.clockPosition}
      data-clock-in-page={clockInPage(settings, page) ? "true" : "false"}
      aria-hidden={!active}
    >
      <div class={styles.shortcuts} data-header-shortcuts>
        <HeaderFocusIndicator key={settings.clockPosition} env={env} theme={settings.theme} />
        {gear}
        <HomeControl
          env={env}
          id="samsung-home-shortcut"
          controlKey="samsung-home-shortcut"
          className={styles.shortcut + " " + styles.nativeShortcut}
          title={t("common.samsungHome")}
        >
          <Icon icon={House} />
        </HomeControl>
        {network.visible && (
          <HomeControl
            env={env}
            id="network"
            controlKey={NETWORK_KEY}
            className={styles.shortcut + " " + styles.nativeShortcut}
            title={getNetworkLabel(network, t)}
          >
            <NetworkStatus status={env.status} />
          </HomeControl>
        )}
      </div>
      {tabs}
      <HeaderStatus settings={env.settings} status={env.status} clock={env.runtime.clock} />
    </header>
  );
};
