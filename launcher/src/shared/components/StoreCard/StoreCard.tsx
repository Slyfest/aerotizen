import type { LucideIcon } from "lucide-preact";
import { CirclePlus } from "lucide-preact";
import type { ComponentChildren, VNode } from "preact";

import { useTranslation } from "../../i18n/useTranslation";
import { Icon } from "../../icons/Icon/Icon";

import styles from "./StoreCard.module.css";

interface ControlProps {
  children: ComponentChildren;
  className: string;
  label: string;
}

interface Props {
  /** Defaults to the Add apps card; other shortcuts pass their own icon and text. */
  icon?: LucideIcon;
  label?: string;
  renderControl(props: ControlProps): VNode;
  size: "large" | "small";
  subtitle?: string | null;
}

export const StoreCard = ({ size, renderControl, icon = CirclePlus, label, subtitle }: Props) => {
  const { t } = useTranslation();
  const title = label ?? t("apps.add");
  const detail = subtitle === undefined ? t("apps.store") : subtitle;
  return renderControl({
    className: styles.card + " " + styles[size],
    label: title,
    children: (
      <div class={styles.content}>
        <Icon icon={icon} class={styles.icon} data-app-store-part="icon" />
        <div class={styles.label} data-app-store-part="label">
          {title}
          {detail ? (
            <div class={styles.subtitle} data-app-store-part="subtitle">
              {detail}
            </div>
          ) : null}
        </div>
      </div>
    ),
  });
};
