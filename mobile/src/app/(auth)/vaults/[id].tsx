import Header from "@/components/Header";
import VaultDetailInfoCard from "@/components/VaultDetailInfoCard";
import VaultTemperatureInfo from "@/components/VaultTemperatureInfo";
import { View, FlatList, ActivityIndicator, TouchableOpacity, Text, RefreshControl } from "react-native";
import { Temperature, Vault } from "@/types/vault";
import { router } from "expo-router";
import { useLocalSearchParams } from "expo-router";
import { useVault } from "@/hooks/useVault";
import { useEffect, useState } from "react";
import { colors, styles } from "@/styles";

export default function VaultDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { getVaultById, getTemperatures } = useVault();

  const vault: Vault | undefined = getVaultById(id);

  const [temperatures, setTemperatures] = useState<Temperature[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    async function loadTemperatures() {
      if (!vault || !id) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      const result = await getTemperatures(id);

      setTemperatures(result);
      setIsLoading(false);
    }

    loadTemperatures();
  }, [id, vault]);

  async function refreshTemperatures() {
    setRefreshing(true);
    try {
      const result = await getTemperatures(id);
      setTemperatures(result);
    } finally {
      setRefreshing(false);
    }
  }
  
  function onModify() {
    router.push({
      pathname: "/(auth)/vaults/modify/[id]",
      params: { id: vault!.id! },
    })
  }

  return (
    <View style={styles.app.screen}>
      <Header title="Détails du coffre" retour />
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : !vault ? (
        <View style={styles.loading}>
          <Text>Coffre introuvable.</Text>
        </View>
      ) : (
        <View style={styles.vaultForm.scroll}>
          <VaultDetailInfoCard vault={vault}/>

          <TouchableOpacity style={styles.vaultList.button} onPress={onModify}>
            <Text style={styles.vaultList.buttonText}>Modifier le coffre</Text>
          </TouchableOpacity>

          <FlatList
            data={temperatures}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={refreshTemperatures} />
            }
            style={styles.vaultList.list}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.vaultList.cardWrapper}>
                <VaultTemperatureInfo temperature={item}/>
              </View>
            )}
          />
        </View>
      )}
    </View>
  );
}
