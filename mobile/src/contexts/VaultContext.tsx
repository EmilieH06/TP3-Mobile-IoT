import { useAuth } from "@/hooks/useAuth";
import { useSegments } from "expo-router";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  orderBy,
  limit,
} from "firebase/firestore";
import React, { createContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { db } from "../../firebaseConfig";
import { Vault, VaultContextType, VaultState } from "../types/vault";

export const VaultContext = createContext<VaultContextType | undefined>(
  undefined,
);

async function fetchVaults() {
  const querySnapshot = await getDocs(collection(db, "coffres"));
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    // Conserver la lecture des coffres enregistrés avec l'ancien champ.
    nom: doc.data().nom ?? doc.data().name,
  })) as Vault[];
}

export function VaultContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { appUser } = useAuth();
  const route = useSegments().join("/");

  const [vaults, setVault] = useState<Vault[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  async function loadVaults() {
    if (!appUser?.id) {
      Alert.alert("Vous devez être connecté pour charger les coffres.");
      return;
    }
    try {
      setVault(await fetchVaults());
    } catch {
      Alert.alert("Impossible de charger les coffres.");
    }
  }

  useEffect(() => {
    if (!appUser) return;
    let actif = true;
    fetchVaults()
      .then((result) => {
        if (actif) setVault(result);
      })
      .catch(() => {
        if (actif) Alert.alert("Impossible de charger les coffres.");
      })
      .finally(() => {
        if (actif) setIsLoading(false);
      });
    return () => {
      actif = false;
    };
  }, [appUser, route]);

  function validateVault(
    name: string,
    code: string,
    tempMin: number,
    tempMax: number
  ) {
    if (!name.trim()) {
      throw new Error("Le nom est obligatoire.");
    }

    //https://stackoverflow.com/questions/175739/how-can-i-check-if-a-string-is-a-valid-number
    if (!/^\d{4}$/.test(code)) {
      throw new Error("Le code doit contenir exactement 4 chiffres.");
    }

    //https://stackoverflow.com/questions/175739/how-can-i-check-if-a-string-is-a-valid-number
    if (!Number.isFinite(tempMin) || !Number.isFinite(tempMax)) {
      throw new Error("Les températures doivent être des nombres.");
    }

    if (tempMin >= tempMax) {
      throw new Error("TempMin doit être inférieur à tempMax.");
    }
  }

  async function addVault(id: string, name: string, code: string, tempMin: number, tempMax: number) {
    try {
      if (appUser && appUser.id) {

        if (!id.trim()) {
          throw new Error("Id invalide.");
        }

        validateVault(name, code, tempMin, tempMax);

        const vaultRef = doc(db, "coffres", id);

        const vaultExists = await getDoc(vaultRef);

        if (vaultExists.exists()) {
          throw new Error("Cet identifiant de coffre existe déjà.");
        }

        const vaultData: Vault = {
          nom: name.trim(),
          code,
          tempMin,
          tempMax,
          state: VaultState.Ouvert,
          userId: appUser.id,
        };

        await setDoc(vaultRef, vaultData);

        const newVault: Vault = {
          id,
          ...vaultData,
        };

        setVault((currentVault) => [...currentVault, newVault]);
      }
    } catch {
      Alert.alert("An unexpected error occured");
    }
  }

  async function modifyVault(vaultId: string, name: string, code: string, tempMin: number, tempMax: number) {
    try {
      if (appUser && appUser.id) {
        validateVault(name, code, tempMin, tempMax);

        const vaultRef = doc(db, "coffres", vaultId);

        const vaultDoc = await getDoc(vaultRef);

        if (!vaultDoc.exists()) {
          throw new Error("Coffre introuvable.");
        }

        const updatedData = {
          nom: name.trim(),
          code,
          tempMin,
          tempMax,
        };

        await updateDoc(vaultRef, updatedData);

        const updatedVaults = vaults.map((vault) => {
          if (vault.id === vaultId) {
            return { ...vault, ...updatedData };
          }

          return vault;
        });

        setVault(updatedVaults);
      }
    } catch {
      Alert.alert("An unexpected error occured");
    }
  }

  function getVaultById(vaultId: string) {
    return vaults.find((vault) => vault.id === vaultId);
  }

  async function getTemperatures(vaultId: string) {
    try {
      if (!appUser?.id) {
        throw new Error("Vous n'êtes pas connecté.");
      }

      const vault = vaults.find((v) => v.id === vaultId);

      if (!vault) {
        throw new Error("Coffre introuvable.");
      }

      const q = query(
        collection(db, "mesures"),
        where("vaultId", "==", vaultId),
        orderBy("time", "desc"),
        limit(20)
      );

      const querySnapshot = await getDocs(q);

      const temperatures = querySnapshot.docs.map((document) => {
        const data = document.data();

        return {
          id: document.id,
          vaultId: data.vaultId,
          temperature: data.temperature,
          time: data.time,
          outOfRange: data.temperature < vault.tempMin! || data.temperature > vault.tempMax!,
        };
      });
      return temperatures;

    } catch {
      Alert.alert("Impossible de récupérer les températures.");
      return [];
    }
  }

  return (
    <VaultContext.Provider
      value={{
        isLoading: appUser ? isLoading : false,
        vaults: appUser ? vaults : [],
        loadVaults,
        addVault,
        modifyVault,
        getVaultById,
        getTemperatures,
      }}
    >
      {children}
    </VaultContext.Provider>
  );
}
