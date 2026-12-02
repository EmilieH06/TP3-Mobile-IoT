import { styles } from "@/styles";
import { Text, TouchableOpacity } from "react-native";
import type { Vault } from "../types/vault";
import { router } from "expo-router";
import { Timestamp } from "firebase/firestore";

type Props = {
  vault: Vault;
  event: {
    state: string;
    //https://firebase.google.com/docs/firestore/pipelines/functions/timestamp-functions?hl=fr
    //https://stackoverflow.com/questions/34718668/firebase-timestamp-to-date-and-time
    horodatage: Timestamp;
  };
};

export default function VaultInfo({ vault, event }: Props) {
  function onDetail() {
    router.push({
      pathname: "/vaults/[id]",
      params: { id: vault.id! },
    })
  }

  return (
    <TouchableOpacity style={styles.vaultCard.container} onPress={onDetail}>
      <Text style={styles.vaultCard.title}>
        Id: {vault.id} --- Nom: {vault.nom}
      </Text>

      <Text style={styles.vaultCard.text}>
        État: {event.state}
      </Text>
      <Text style={styles.vaultCard.text}>
        Température: {vault.temperatures?.[vault.temperatures.length - 1]?.temperature}
      </Text>
      <Text 
        style={styles.vaultCard.text}
        //https://firebase.google.com/docs/firestore/pipelines/functions/timestamp-functions?hl=fr
        //https://stackoverflow.com/questions/34718668/firebase-timestamp-to-date-and-time
      >
        Dernière modification: {event.horodatage.toDate().toLocaleString("fr-CA")}
      </Text>
    </TouchableOpacity>
  );
}
