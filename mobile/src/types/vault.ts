export enum VaultState {
  Ouvert = "Ouvert",
  Ferme = "Fermé"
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
  tempMin?: number;
  tempMax?: number;
  time?: string;
  userId: string;
}

export type VaultContextType = {
  isLoading: boolean;
  vaults: Vault[];
  addVault: (id: string, nom: string, code: string, tempMin: number, tempMax: number) => void;
  modifyVault: (vaultId: string, nom: string, code: string, tempMin: number, tempMax: number) => void;
  getVaultById: (vaultId: string) => Vault | undefined;
  getTemperatures: (vaultId: string) => Promise<Temperature[]>;
};
