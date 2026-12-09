import { useAuth } from "@/hooks/useAuth";
import { useVault } from "@/hooks/useVault";
import { Badge, BadgeContextType, UnknownBadge } from "@/types/badge";
import { useSegments } from "expo-router";
import { FirebaseError } from "firebase/app";
import { collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, setDoc, Timestamp, updateDoc, where } from "firebase/firestore";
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
  const { getVaultById } = useVault();
  // https://docs.expo.dev/router/reference/hooks/#usesegments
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

  async function assignBadge(uid: string, name: string, vaultIds: string[]) {
    try {
      if (!appUser?.id) {
        throw new Error("Vous devez être connecté pour assigner un badge.");
      }
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test
      if (!/^[0-9A-F]+$/.test(uid)) {
        throw new Error("L'UID doit être en hexadécimal majuscule, sans séparateur.");
      }
      if (!name.trim()) {
        throw new Error("Le nom de la personne est obligatoire.");
      }
      if (vaultIds.length === 0) {
        throw new Error("Veuillez cocher au moins un coffre enregistré.");
      }
      if (!vaultIds.every((id) => getVaultById(id))) {
        throw new Error("Les coffres autorisés doivent être des coffres enregistrés.");
      }
      if (!unknownBadges.find((badge) => badge.uid === uid)) {
        throw new Error("Ce badge ne figure plus parmi les badges inconnus.");
      }

      const badgeRef = doc(db, "badges", uid);
      const existingBadge = await getDoc(badgeRef);
      if (existingBadge.exists()) {
        throw new Error("Ce badge est déjà enregistré.");
      }

      const badgeData = {
        nom: name.trim(),
        coffres: vaultIds,
        actif: true,
      };
      await setDoc(badgeRef, badgeData);

      setBadges((current) => [...current, { uid, ...badgeData }]);
      setUnknownBadges((current) => current.filter((badge) => badge.uid !== uid));
      setErrorMessage(null);
      return true;
    } catch (error) {
      console.error("Erreur lors de l'assignation du badge.", error);
      if (error instanceof Error && !(error instanceof FirebaseError)) {
        Alert.alert("Erreur", error.message);
      } else {
        Alert.alert("Erreur", "Impossible d'assigner le badge.");
      }
      return false;
    }
  }

  async function updateBadge(uid: string, name: string, vaultIds: string[], active: boolean) {
    try {
      if (!appUser?.id) {
        throw new Error("Vous devez être connecté pour modifier un badge.");
      }
      if (!badges.find((badge) => badge.uid === uid)) {
        throw new Error("Ce badge n'est pas enregistré.");
      }
      if (!name.trim()) {
        throw new Error("Le nom de la personne est obligatoire.");
      }
      if (vaultIds.length === 0) {
        throw new Error("Veuillez cocher au moins un coffre enregistré.");
      }
      if (!vaultIds.every((id) => getVaultById(id))) {
        throw new Error("Les coffres autorisés doivent être des coffres enregistrés.");
      }

      const badgeData = {
        nom: name.trim(),
        coffres: vaultIds,
        actif: active,
      };
      await updateDoc(doc(db, "badges", uid), badgeData);

      setBadges((current) =>
        current.map((badge) => (badge.uid === uid ? { uid, ...badgeData } : badge)),
      );
      setErrorMessage(null);
      return true;
    } catch (error) {
      console.error("Erreur lors de la modification du badge.", error);
      if (error instanceof Error && !(error instanceof FirebaseError)) {
        Alert.alert("Erreur", error.message);
      } else {
        Alert.alert("Erreur", "Impossible de modifier le badge.");
      }
      return false;
    }
  }

  async function deleteBadge(uid: string) {
    try {
      if (!appUser?.id) {
        throw new Error("Vous devez être connecté pour supprimer un badge.");
      }

      await deleteDoc(doc(db, "badges", uid));

      setBadges((current) => current.filter((badge) => badge.uid !== uid));
      return true;
    } catch (error) {
      console.error("Erreur lors de la suppression du badge.", error);
      if (error instanceof Error && !(error instanceof FirebaseError)) {
        Alert.alert("Erreur", error.message);
      } else {
        Alert.alert("Erreur", "Impossible de supprimer le badge.");
      }
      return false;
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
        assignBadge,
        updateBadge,
        deleteBadge,
      }}
    >
      {children}
    </BadgeContext.Provider>
  );
}
