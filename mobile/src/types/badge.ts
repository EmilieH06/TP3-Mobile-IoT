export interface Badge {
  uid: string;
  nom: string;
  coffres: string[];
  actif: boolean;
}

export type BadgeContextType = {
  badges: Badge[];
  isLoading: boolean;
  errorMessage: string | null;
  loadBadges: () => Promise<void>;
};
