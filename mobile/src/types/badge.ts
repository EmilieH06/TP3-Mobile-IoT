export interface Badge {
  uid: string;
  nom: string;
  coffres: string[];
  actif: boolean;
}

export interface UnknownBadge {
  uid: string;
  time: string;
}

export type BadgeContextType = {
  badges: Badge[];
  unknownBadges: UnknownBadge[];
  isLoading: boolean;
  errorMessage: string | null;
  loadBadges: () => Promise<void>;
};
