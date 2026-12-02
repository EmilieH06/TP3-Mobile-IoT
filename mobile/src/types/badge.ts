export enum BadgeState {
  BADGE_INCONNU = "Badge inconnu",
  BADGE_REFUSE = "Badge refusé"
}

export interface Badge {
  id?: string;
  nom: string;
  state: BadgeState;
  coffres: string[];
  actif: boolean;
  userId: string;
}

export type BadgeContextType = {
  isLoading: boolean;
  badges: Badge[];
  addBadge: (uid: string, name: string, coffres: string[], actif: boolean) => void;
  modifyBadge: (badgeUid: string, name: string, coffres: string[], actif: boolean) => void;
  deleteBadge: (badgeUid: string) => void;
  getBadgeById: (badgeUid: string) => Badge | undefined;
};
