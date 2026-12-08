import type { Timestamp } from "firebase/firestore";

export enum VaultState {
  Ouvert = "Ouvert",
  Ferme = "Fermé"
}

export interface VaultEvent {
  type: string;
  coffre: string;
  horodatage: Timestamp;
  badge?: string;
}

export interface Measure {
  coffre: string;
  temperature: number;
  horodatage: Timestamp;
}

export interface Temperature {
  id: string;
  vaultId: string;
  temperature: number;
  time: string;
  outOfRange: boolean;
}

export interface Vault {
  id?: string;
  nom: string;
  state: VaultState;
  code: string;
  temperatures?: Temperature[];
  tempMin: number;
  tempMax: number;
  dateCreation?: Timestamp;
  time?: string;
  userId: string;
}

export type VaultContextType = {
  isLoading: boolean;
  vaults: Vault[];
  loadVaults: () => Promise<void>;
  addVault: (id: string, name: string, code: string, tempMin: number, tempMax: number) => Promise<boolean>;
  modifyVault: (vaultId: string, name: string, code: string, tempMin: number, tempMax: number) => Promise<boolean>;
  getVaultById: (vaultId: string) => Vault | undefined;
  getTemperatures: (vaultId: string) => Promise<Temperature[]>;
};
