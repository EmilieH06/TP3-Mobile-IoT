import { Vault } from "@/types/vault"

export enum BadgeState {
  BADGE_INCONNU = "Badge inconnu",
  BADGE_REFUSE = "Badge refusé"
}

export interface Badge {
  id?: string;
  name: string;
  state: BadgeState;
  authorizedVaults: Vault[];
  active: boolean;
  userId: string;
}

export type BadgeContextType = {
  isLoading: boolean;
  badges: Badge[];
  addBadge: (uid: string, name: string, authorizedVaults: Vault[], active: boolean) => void;
  modifyBadge: (badgeUid: string, name: string, authorizedVaults: Vault[], active: boolean) => void;
  getBadgeById: (badgeUid: string) => Badge | undefined;
};
