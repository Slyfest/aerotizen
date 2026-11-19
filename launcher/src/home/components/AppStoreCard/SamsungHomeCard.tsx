import { House } from "lucide-preact";

import { StoreCard } from "../../../shared/components/StoreCard/StoreCard";
import { useTranslation } from "../../../shared/i18n/useTranslation";
import type { HomeEnvironment } from "../../types";
import { HomeControl } from "../HomeControl/HomeControl";

// Aurora has no Samsung Home button in the header, so All apps offers it as a card beside Add apps.
export const SamsungHomeCard = ({ env, registered }: { env: HomeEnvironment; registered: boolean }) => {
  const { t } = useTranslation();
  return (
    <StoreCard
      size="large"
      icon={House}
      label={t("common.samsungHome")}
      subtitle={null}
      renderControl={({ className, label, children }) => (
        <HomeControl
          env={env}
          controlKey="samsung-home-shortcut"
          registered={registered}
          className={className}
          title={label}
        >
          {children}
        </HomeControl>
      )}
    />
  );
};
