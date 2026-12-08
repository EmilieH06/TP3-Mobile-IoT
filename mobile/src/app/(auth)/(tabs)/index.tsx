import Header from "@/components/Header";
import VaultInfoCard from "@/components/VaultInfoCard";
import { colors, styles } from "@/styles";
import { View, FlatList, ActivityIndicator, TouchableOpacity, Text, RefreshControl } from "react-native";
import { useVault } from "@/hooks/useVault";
import { router } from "expo-router";
import { useState } from "react";

export default function Vaults() {
  const {isLoading, vaults, loadVaults} = useVault();
  const [refreshing, setRefreshing] = useState(false);

  async function refreshVaults() {
    setRefreshing(true);
    try {
      await loadVaults();
    } finally {
      setRefreshing(false);
    }
  }

  function onAdd() {
    router.push("/(auth)/vaults/create")
  }

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  } else {
    return (
      <View style={styles.app.screen}>
        <Header title="Coffres" />

        <TouchableOpacity style={styles.vaultList.button} onPress={onAdd}>
          <Text style={styles.vaultList.buttonText}>Ajouter un coffre</Text>
        </TouchableOpacity>

        <FlatList
          data={vaults}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refreshVaults} />
          }
          style={styles.vaultList.list}
          keyExtractor={(vault, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.vaultList.cardWrapper}>
              <VaultInfoCard vault={item} event={event}/>
            </View>
          )}
        />
      </View>
    );
  }
}
