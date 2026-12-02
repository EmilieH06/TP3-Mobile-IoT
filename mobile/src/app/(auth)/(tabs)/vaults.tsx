import Header from "@/components/Header";
import VaultInfoCard from "@/components/VaultInfoCard";
import { colors, styles } from "@/styles";
import { View, FlatList, ActivityIndicator, TouchableOpacity, Text } from "react-native";
import { useVault } from "@/hooks/useVault";
import { router } from "expo-router";
import { Timestamp } from "firebase/firestore";// temporaire // il faut les événements

export default function Vaults() {
  const {isLoading, vaults} = useVault();

  const event = {state: "Ouverture", 
    horodatage: Timestamp.fromDate(new Date(2026, 10, 29, 17, 0, 50))
    }// temporaire // il faut les événements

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
