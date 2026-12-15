import { ArrowLeftRight, Bell, Palette, UserRound } from "lucide-react";
import type { SettingsGroup, SettingsSectionConfig, SettingsSectionId } from "../types/settings.types";

export const SETTINGS_GROUPS: SettingsGroup[] = ["Settings"];

export const SETTINGS_SECTIONS: SettingsSectionConfig[] = [
  {
    id: "profile",
    label: "Account",
    description: "View and update your personal account details, or sign out.",
    icon: UserRound,
    group: "Settings",
    keywords: ["profile", "account", "name", "email", "phone", "logout"],
  },
  {
    id: "preferences",
    label: "Preferences",
    description: "Choose a light, dark, or system theme for Clearview CRM.",
    icon: Palette,
    group: "Settings",
    keywords: ["theme", "dark mode", "light mode", "system"],
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Manage browser push notifications on this device.",
    icon: Bell,
    group: "Settings",
    keywords: ["alerts", "browser", "push", "notifications"],
  },
  {
    id: "import-export",
    label: "Import / Export",
    description: "Import CRM records from files or export your workspace data.",
    icon: ArrowLeftRight,
    group: "Settings",
    keywords: ["import", "export", "csv", "spreadsheet", "backup"],
  },
];

export const DEFAULT_SETTINGS_SECTION_ID: SettingsSectionId = "profile";
