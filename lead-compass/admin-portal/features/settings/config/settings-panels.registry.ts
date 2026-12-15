import { lazy } from "react";
import type { SettingsPanelComponent, SettingsSectionId } from "../types/settings.types";

export const SETTINGS_PANEL_REGISTRY: Record<SettingsSectionId, SettingsPanelComponent> = {
  profile: lazy(() => import("../panels/ProfilePanel")),
  preferences: lazy(() => import("../panels/PreferencesPanel")),
  notifications: lazy(() => import("../panels/NotificationsPanel")),
  "import-export": lazy(() => import("../panels/ImportExportPanel")),
};

export function getSettingsPanelComponent(id: SettingsSectionId): SettingsPanelComponent {
  return SETTINGS_PANEL_REGISTRY[id] ?? SETTINGS_PANEL_REGISTRY.profile;
}
