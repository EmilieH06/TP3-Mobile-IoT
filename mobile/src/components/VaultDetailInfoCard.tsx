import { styles } from "@/styles";
import { Text, View } from "react-native";
import type { Vault } from "../types/vault";

type Props = {
  vault: Vault;
};

export default function VaultDetailInfo({ vault }: Props) {
  return (
    <View style={styles.vaultDetail.container}>
      <Text style={styles.vaultDetail.title}>
        Id: {vault.id} --- Nom: {vault.name}
      </Text>
    </View>
  );
}
