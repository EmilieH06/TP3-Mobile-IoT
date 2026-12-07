import { useAuth } from "@/hooks/useAuth";
import { Badge, BadgeContextType, UnknownBadge } from "@/types/badge";
import { useSegments } from "expo-router";
import { collection, getDocs, orderBy, query, Timestamp, where } from "firebase/firestore";
import React, { createContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { db } from "../../firebaseConfig";

export const BadgeContext = createContext<BadgeContextType | undefined>(undefined);

async function fetchBadges(): Promise<{ badges: Badge[]; unknownBadges: UnknownBadge[] }> {
  const [querySnapshot, events] = await Promise.all([
    getDocs(collection(db, "badges")),
    getDocs(
      query(
        collection(db, "evenements"),
        where("type", "==", "BADGE_INCONNU"),
        orderBy("horodatage", "desc"),
      ),
    ),
  ]);

  const badges = querySnapshot.docs.map((document) => {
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

  const unknownBadges: UnknownBadge[] = [];
  for (const document of events.docs) {
    const data = document.data();
    if (
      typeof data.badge !== "string" ||
      !data.badge.trim() ||
      !(data.horodatage instanceof Timestamp)
    ) {
      throw new Error(`Données invalides pour l'événement ${document.id}.`);
    }

    if (
      !badges.find((badge) => badge.uid === data.badge) &&
      !unknownBadges.find((badge) => badge.uid === data.badge)
    ) {
      unknownBadges.push({
        uid: data.badge,
        // https://firebase.google.com/docs/reference/js/firestore.timestamp#timestamptodate
        time: data.horodatage.toDate().toLocaleString("fr-CA"),
      });
    }
  }

  return { badges, unknownBadges };
}

export function BadgeContextProvider({ children }: { children: React.ReactNode }) {
  const { appUser } = useAuth();
  const route = useSegments().join("/");
  const [badges, setBadges] = useState<Badge[]>([]);
  const [unknownBadges, setUnknownBadges] = useState<UnknownBadge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function loadBadges() {
    if (!appUser?.id) {
      Alert.alert("Vous devez être connecté pour charger les badges.");
      return;
    }

    try {
      const result = await fetchBadges();
      setBadges(result.badges);
      setUnknownBadges(result.unknownBadges);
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
          setBadges(result.badges);
          setUnknownBadges(result.unknownBadges);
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
        unknownBadges: appUser ? unknownBadges : [],
        isLoading: appUser ? isLoading : false,
        errorMessage,
        loadBadges,
      }}
    >
      {children}
    </BadgeContext.Provider>
  );
}
