import { colors } from "@/styles";

export interface EventType {
  value: string;
  label: string;
  icon: "lock-open-variant" | "lock" | "card-account-details-outline" | "card-off-outline" | "dialpad" | "thermometer-alert" | "motion-sensor";
  color: string;
}

export const eventTypes: EventType[] = [
  { value: "OUVERTURE", label: "Ouverture", icon: "lock-open-variant", color: colors.primary },
  { value: "FERMETURE", label: "Fermeture", icon: "lock", color: colors.primary },
  { value: "BADGE_INCONNU", label: "Badge inconnu", icon: "card-account-details-outline", color: colors.warning },
  { value: "BADGE_REFUSE", label: "Badge refusé", icon: "card-off-outline", color: colors.danger },
  { value: "CODE_ERRONE", label: "Code erroné", icon: "dialpad", color: colors.danger },
  { value: "TEMP_ALERTE", label: "Alerte de température", icon: "thermometer-alert", color: colors.danger },
  { value: "MOUVEMENT", label: "Mouvement détecté", icon: "motion-sensor", color: colors.warning },
];

export interface JournalEvent {
  id: string;
  type: string;
  vaultId: string;
  badgeLabel?: string;
  time: string;
}

export type JournalContextType = {
  loadEvents: (vaultId: string | null, type: string | null) => Promise<JournalEvent[]>;
};
