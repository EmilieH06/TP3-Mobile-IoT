import { styles } from "@/styles";
import { Text, View, FlatList, TouchableOpacity } from "react-native";
import { useState, useEffect } from "react";
import type { Badge } from "../types/badge";
import type { Vault } from "../types/vault";
import VaultInfoCard from "@/components/VaultInfoCard";
import { useVault } from "@/hooks/useVault";
import { router } from "expo-router";

type Props = {
  badge: Badge;
};

export default function BadgeInfo({ badge }: Props) {
  const [vaults, setVaults] = useState<Vault[] | undefined>();
  const {getVaultById} = useVault();

  function onModify() {
    router.push({
      pathname: "/(auth)/badges/modify/[id]",
      params: { id: badge!.id! },
    })
  }

  useEffect(() => {
    const fetchVaults = async () => {
      const results = await Promise.all(
        badge.coffres.map((id) => getVaultById(id))
      );

      setVaults(results.filter((vault) => vault !== undefined));
    };

    fetchVaults();
  }, [badge.coffres]);

  return (
    <View style={styles.vaultCard.container}>
      <Text style={styles.vaultCard.title}>
        Id: {badge.id}
      </Text>
      <Text style={styles.vaultCard.title}>
        Votre nom: {badge.nom}
      </Text>
      <Text style={styles.vaultCard.text}>
        État: {badge.state}
      </Text>
      <Text style={styles.vaultCard.text}>
        Activité: {badge.actif ? "Actif" : "Inactif"}
      </Text>
      <Text style={styles.vaultCard.text}>
        Coffres accessibles avec ce badge:
      </Text>
      <View style={styles.divider.horizontalInvisible}/>
      <FlatList
        data={vaults}
        style={styles.vaultList.list}
        keyExtractor={(vault, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={styles.vaultList.cardWrapper}>
            <VaultInfoCard vault={item}/>
          </View>
        )}
      />
      
      <TouchableOpacity style={styles.vaultList.button} onPress={onModify}>
        <Text style={styles.vaultList.buttonText}>Modifier</Text>
      </TouchableOpacity>
    </View>
  );
}
