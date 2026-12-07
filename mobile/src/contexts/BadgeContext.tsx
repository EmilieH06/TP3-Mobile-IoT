import { useAuth } from "@/hooks/useAuth";
import { Badge, BadgeContextType } from "@/types/badge";
import { useSegments } from "expo-router";
import { collection, getDocs } from "firebase/firestore";
import React, { createContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { db } from "../../firebaseConfig";

export const BadgeContext = createContext<BadgeContextType | undefined>(undefined);

async function fetchBadges(): Promise<Badge[]> {
  const querySnapshot = await getDocs(collection(db, "badges"));

  return querySnapshot.docs.map((document) => {
    const data = document.data();
    if (
      typeof data.nom !== "string" ||
      !Array.isArray(data.coffres) ||
      !data.coffres.every((coffre) => typeof coffre === "string") ||
      typeof data.actif !== "boolean"
    ) {
      throw new Error(`Données invalides pour le badge ${document.id}.`);
    }

    return {
      uid: document.id,
      nom: data.nom,
      coffres: data.coffres,
      actif: data.actif,
    };
  });
}

export function BadgeContextProvider({ children }: { children: React.ReactNode }) {
  const { appUser } = useAuth();
  const route = useSegments().join("/");
  const [badges, setBadges] = useState<Badge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function loadBadges() {
    if (!appUser?.id) {
      Alert.alert("Vous devez être connecté pour charger les badges.");
      return;
    }

    try {
      setBadges(await fetchBadges());
      setErrorMessage(null);
    } catch (error) {
      console.error("Erreur lors du chargement des badges.", error);
      setErrorMessage("Impossible de charger les badges.");
      Alert.alert("Impossible de charger les badges.");
    }
  }

  useEffect(() => {
    if (!appUser?.id || route !== "(auth)/(tabs)/badges") return;
    let actif = true;

    fetchBadges()
      .then((result) => {
        if (actif) {
          setBadges(result);
          setErrorMessage(null);
        }
      })
      .catch((error) => {
        if (actif) {
          console.error("Erreur lors du chargement des badges.", error);
          setErrorMessage("Impossible de charger les badges.");
          Alert.alert("Impossible de charger les badges.");
        }
      })
      .finally(() => {
        if (actif) setIsLoading(false);
      });

    return () => {
      actif = false;
    };
  }, [appUser, route]);

  return (
    <BadgeContext.Provider
      value={{
        badges: appUser ? badges : [],
        isLoading: appUser ? isLoading : false,
        errorMessage,
        loadBadges,
      }}
    >
      {children}
    </BadgeContext.Provider>
  );
}
