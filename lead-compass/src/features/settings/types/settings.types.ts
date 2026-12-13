import type { ComponentType, LazyExoticComponent } from "react";
import type { LucideIcon } from "lucide-react";

export type SettingsGroup =
  | "Settings";

export type SettingsSectionId =
  | "profile"
  | "preferences"
  | "notifications"
  | "import-export";

export interface SettingsSectionConfig {
  id: SettingsSectionId;
  label: string;
  description: string;
  icon: LucideIcon;
  group: SettingsGroup;
  badge?: string;
  badgeVariant?: "default" | "secondary" | "outline" | "destructive";
  keywords?: string[];
}

export type SettingsPanelComponent =
  | ComponentType
  | LazyExoticComponent<ComponentType>;

