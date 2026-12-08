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

export default function VaultInfo({ vault }: Props) {
  const temperature = vault.temperatures?.[0];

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
        Id: {vault.id} --- Nom: {vault.nom}
      </Text>

      <Text style={styles.vaultCard.text}>
        État: {event.state}
      </Text>
      <Text style={[styles.vaultCard.text, temperature?.outOfRange && styles.temperature.danger]}>
        Température: {temperature ? `${temperature.temperature} °C` : "Aucune mesure"}
      </Text>
      <Text style={[styles.vaultCard.text, temperature?.outOfRange && styles.temperature.danger]}>
        Heure de la mesure: {temperature?.time ?? "Aucune mesure"}
      </Text>
    </TouchableOpacity>
  );
}
