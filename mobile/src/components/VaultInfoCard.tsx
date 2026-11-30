import { styles } from "@/styles";
import { Text, TouchableOpacity } from "react-native";
import type { Vault } from "../types/vault";
import { router } from "expo-router";

type Props = {
  vault: Vault;
};

export default function VaultInfo({ vault }: Props) {
  function onDetail() {
    router.push({
      pathname: "/vaults/[id]",
      params: { id: vault.id! },
    })
  }

  return (
    <TouchableOpacity style={styles.vaultCard.container} onPress={onDetail}>
      <Text style={styles.vaultCard.title}>
        Id: {vault.id} --- Nom: {vault.name}
      </Text>

      <Text style={styles.vaultCard.text}>
        État: {vault.state}
      </Text>
      <Text style={styles.vaultCard.text}>
        Température: {vault.temperatures?.[vault.temperatures.length - 1]?.temperature}
      </Text>
      <Text style={styles.vaultCard.text}>
        Dernière modification: {vault.time}
      </Text>
    </TouchableOpacity>
  );
}
