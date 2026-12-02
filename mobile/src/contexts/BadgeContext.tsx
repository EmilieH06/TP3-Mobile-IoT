import { useAuth } from "@/hooks/useAuth";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import React, { createContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { db } from "../../firebaseConfig";
import { Badge, BadgeContextType, BadgeState } from "../types/badge";

export const BadgeContext = createContext<BadgeContextType | undefined>(
  undefined,
);

export function BadgeContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { appUser } = useAuth();

  const [badges, setBadge] = useState<Badge[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadBadge = async () => {
      try {
        if (!appUser || !appUser.id) {
          setIsLoading(false);
          return;
        }
        setIsLoading(true);

        const q = query(
          collection(db, "badges"),
          where("userId", "==", appUser.id),
        );

        const querySnapshot = await getDocs(q);

        const fetchedBadge = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Badge[];

        setBadge(fetchedBadge);
      } catch {
        Alert.alert("An error occured during loading");
      } finally {
        setIsLoading(false);
      }
    };

    loadBadge();
  }, [appUser]);

  async function addBadge(uid: string, nom: string, coffres: string[], actif: boolean) {
    try {
      if (appUser && appUser.id) {
        if (!uid.trim()) {
          throw new Error("Id invalide.");
        }
        const badgeRef = doc(db, "badges", uid);

        const badgeExists = await getDoc(badgeRef);

        if (badgeExists.exists()) {
          throw new Error("Cet identifiant de badge existe déjà."); // mettre le plus recent ici
        }

        const badgeData: Badge = {
          nom: nom.trim(),
          coffres,
          actif,
          state: BadgeState.BADGE_INCONNU,
          userId: appUser.id,
        };

        await setDoc(badgeRef, badgeData);

        const newBadge: Badge = {
          id: uid,
          ...badgeData,
        };

        setBadge((currentBadge) => [...currentBadge, newBadge]);
      }
    } catch {
      Alert.alert("An unexpected error occured");
    }
  }

  async function modifyBadge(badgeUid: string, nom: string, coffres: string[], actif: boolean) {
    try {
      if (appUser && appUser.id) {
        const badgeRef = doc(db, "badges", badgeUid);

        const badgeDoc = await getDoc(badgeRef);

        if (!badgeDoc.exists() || badgeDoc.data().userId !== appUser.id) {
          throw new Error("Badge introuvable.");
        }

        const updatedData = {
          nom: nom.trim(),
          coffres,
          actif,
        };

        await updateDoc(badgeRef, updatedData);

        const updatedBadges = badges.map((badge) => {
          if (badge.id === badgeUid) {
            return { ...badge, ...updatedData };
          }

          return badge;
        });

        setBadge(updatedBadges);
      }
    } catch {
      Alert.alert("An unexpected error occured");
    }
  }
  
  async function deleteBadge(badgeUid: string) {
    try {
      if (appUser && appUser.id) {
        //https://firebase.google.com/docs/firestore/manage-data/delete-data?hl=fr
        await deleteDoc(doc(db, "badges", badgeUid));

        setBadge((current) =>
          current.filter((badge) => badge.id !== badgeUid),
        );
      }
    } catch {
      Alert.alert("An unexpected error occured");
    }
  }

  function getBadgeById(badgeUid: string) {
    return badges.find((badge) => badge.id === badgeUid);
  }

  return (
    <BadgeContext.Provider
      value={{
        isLoading,
        badges,
        addBadge,
        modifyBadge,
        deleteBadge,
        getBadgeById,
      }}
    >
      {children}
    </BadgeContext.Provider>
  );
}
