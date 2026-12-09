import { eventTypes, JournalContextType, JournalEvent } from "@/types/journal";
import { collection, getDocs, limit, orderBy, query, QueryConstraint, Timestamp, where } from "firebase/firestore";
import React, { createContext } from "react";
import { db } from "../../firebaseConfig";

export const JournalContext = createContext<JournalContextType | undefined>(undefined);

export function JournalContextProvider({ children }: { children: React.ReactNode }) {
  async function loadEvents(vaultId: string | null, type: string | null) {
    // https://firebase.google.com/docs/reference/js/firestore_.queryconstraint
    const constraints: QueryConstraint[] = [];
    if (vaultId) constraints.push(where("coffre", "==", vaultId));
    if (type) constraints.push(where("type", "==", type));
    constraints.push(orderBy("horodatage", "desc"), limit(50));

    const [eventsSnapshot, badgesSnapshot] = await Promise.all([
      getDocs(query(collection(db, "evenements"), ...constraints)),
      getDocs(collection(db, "badges")),
    ]);

    return eventsSnapshot.docs.map((document) => {
      const data = document.data();
      if (
        !eventTypes.find((eventType) => eventType.value === data.type) ||
        typeof data.coffre !== "string" ||
        !(data.horodatage instanceof Timestamp) ||
        (data.badge !== undefined && typeof data.badge !== "string")
      ) {
        throw new Error(`Données invalides pour l'événement ${document.id}.`);
      }

      const event: JournalEvent = {
        id: document.id,
        type: data.type,
        vaultId: data.coffre,
        time: data.horodatage.toDate().toLocaleString("fr-CA"),
      };
      if (data.badge) {
        // Le nom de la personne si le badge est enregistré, sinon son UID
        const badge = badgesSnapshot.docs.find((badge) => badge.id === data.badge);
        event.badgeLabel = badge?.data().nom ?? `UID ${data.badge}`;
      }
      return event;
    });
  }

  return <JournalContext.Provider value={{ loadEvents }}>{children}</JournalContext.Provider>;
}
