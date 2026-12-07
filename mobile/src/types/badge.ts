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
  assignBadge: (uid: string, name: string, vaultIds: string[]) => Promise<boolean>;
  updateBadge: (uid: string, name: string, vaultIds: string[], active: boolean) => Promise<boolean>;
  deleteBadge: (uid: string) => Promise<boolean>;
};
