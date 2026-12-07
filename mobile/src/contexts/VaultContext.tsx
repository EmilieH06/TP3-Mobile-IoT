import { useAuth } from "@/hooks/useAuth";
import { useSegments } from "expo-router";
import { FirebaseError } from "firebase/app";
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
  Timestamp,
} from "firebase/firestore";
import React, { createContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { db } from "../../firebaseConfig";
import { Measure, Temperature, Vault, VaultContextType, VaultEvent, VaultState } from "../types/vault";

export const VaultContext = createContext<VaultContextType | undefined>(
  undefined,
);

function mapTemperature(id: string, data: Measure, vault: Vault): Temperature {
  if (
    !Number.isFinite(data.temperature) ||
    !(data.horodatage instanceof Timestamp) ||
    !Number.isFinite(vault.tempMin) ||
    !Number.isFinite(vault.tempMax)
  ) {
    throw new Error(`Mesure ou limites de température invalides pour le coffre ${vault.id}.`);
  }

  return {
    id,
    vaultId: data.coffre,
    temperature: data.temperature,
    // https://firebase.google.com/docs/reference/js/firestore.timestamp#timestamptodate
    time: data.horodatage.toDate().toLocaleString("fr-CA"),
    outOfRange: data.temperature < vault.tempMin || data.temperature > vault.tempMax,
  };
}

async function fetchVaults() {
  const querySnapshot = await getDocs(collection(db, "coffres"));
  const fetchedVaults = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    // Conserver la lecture des coffres enregistrés avec l'ancien champ.
    nom: doc.data().nom ?? doc.data().name,
  })) as Vault[];

  if (fetchedVaults.length === 0) return fetchedVaults;

  // Les lectures démarrent en meme temps ; Promise.all attend tous les résultats et signale tout échec.
  // Pour optimiser la vitesse de chargement
  // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/all
  return Promise.all(fetchedVaults.map(async (vault) => {
    const [events, measures] = await Promise.all([
      getDocs(
        query(
          collection(db, "evenements"),
          where("coffre", "==", vault.id),
          orderBy("horodatage", "desc"),
        ),
      ),
      getDocs(
        query(
          collection(db, "mesures"),
          where("coffre", "==", vault.id),
          orderBy("horodatage", "desc"),
          limit(1),
        ),
      ),
    ]);

    const lastEvent = events.docs.find((document) => {
      const data = document.data() as VaultEvent;
      return data.type === "OUVERTURE" || data.type === "FERMETURE";
    });

    vault.state = lastEvent?.data().type === "FERMETURE"
      ? VaultState.Ferme
      : VaultState.Ouvert;

    vault.temperatures = measures.docs.map((document) =>
      mapTemperature(document.id, document.data() as Measure, vault),
    );

    return vault;
  }));
}

export function VaultContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { appUser } = useAuth();
  // https://docs.expo.dev/router/reference/hooks/#usesegments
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
    } catch (error) {
      console.error("Erreur lors du chargement des coffres.", error);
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
      .catch((error) => {
        if (actif) {
          console.error("Erreur lors du chargement des coffres.", error);
          Alert.alert("Impossible de charger les coffres.");
        }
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
    // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test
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
      if (!appUser?.id) {
        throw new Error("Vous devez être connecté pour ajouter un coffre.");
      }

      if (!id.trim()) {
        throw new Error("Id invalide.");
      }

      validateVault(name, code, tempMin, tempMax);

      const vaultRef = doc(db, "coffres", id);

      const vaultExists = await getDoc(vaultRef);

      if (vaultExists.exists()) {
        throw new Error("Cet identifiant de coffre existe déjà.");
      }

      const vaultData = {
        nom: name.trim(),
        code,
        tempMin,
        tempMax,
        // https://firebase.google.com/docs/reference/js/firestore.timestamp#timestampnow
        dateCreation: Timestamp.now(),
        userId: appUser.id,
      };

      await setDoc(vaultRef, vaultData);

      const newVault: Vault = {
        id,
        ...vaultData,
        state: VaultState.Ouvert,
      };

      setVault((currentVault) => [...currentVault, newVault]);
      return true;
    } catch (error) {
      console.error("Erreur lors de l'ajout du coffre.", error);
      if (error instanceof Error && !(error instanceof FirebaseError)) {
        Alert.alert("Erreur", error.message);
      } else {
        Alert.alert("Erreur", "Impossible d'ajouter le coffre.");
      }
      return false;
    }
  }

  async function modifyVault(vaultId: string, name: string, code: string, tempMin: number, tempMax: number) {
    try {
      if (!appUser?.id) {
        throw new Error("Vous devez être connecté pour modifier un coffre.");
      }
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
          return {
            ...vault,
            ...updatedData,
            temperatures: vault.temperatures?.map((temperature) => ({
              ...temperature,
              outOfRange: temperature.temperature < tempMin || temperature.temperature > tempMax,
            })),
          };
        }

        return vault;
      });

      setVault(updatedVaults);
      return true;
    } catch (error) {
      console.error("Erreur lors de la modification du coffre.", error);
      if (error instanceof Error && !(error instanceof FirebaseError)) {
        Alert.alert("Erreur", error.message);
      } else {
        Alert.alert("Erreur", "Impossible de modifier le coffre.");
      }
      return false;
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
        where("coffre", "==", vaultId),
        orderBy("horodatage", "desc"),
        limit(20)
      );

      const querySnapshot = await getDocs(q);

      const temperatures = querySnapshot.docs.map((document) =>
        mapTemperature(document.id, document.data() as Measure, vault),
      );
      return temperatures;

    } catch (error) {
      console.error("Erreur lors du chargement des températures.", error);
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
