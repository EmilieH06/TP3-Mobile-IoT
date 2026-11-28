import Header from "@/components/Header";
import VaultInfoCard from "@/components/VaultInfoCard";
import { StyleSheet, View, FlatList, ActivityIndicator, TouchableOpacity, Text } from "react-native";
import { useVault } from "@/hooks/useVault";
import { router } from "expo-router";

export default function Vaults() {
  const {isLoading, vaults} = useVault();

  function onAdd() {
    router.push("/(auth)/vaults/create")
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator />
      </View>
    );
  } else {
    return (
      <View style={styles.container}>
        <Header title="Coffres" />

        <TouchableOpacity style={styles.button} onPress={onAdd}>
          <Text style={styles.buttonText}>Ajouter un coffre</Text>
        </TouchableOpacity>

        <FlatList
          data={vaults}
          style={styles.flatlistContainer}
          keyExtractor={(vault, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.cardContainer}>
              <VaultInfoCard vault={item}/>
            </View>
          )}
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 4,
    paddingTop: 8,
    backgroundColor: "#e3e3e3",
  },
  flatlistContainer: {
    //https://stackoverflow.com/questions/49426115/react-native-flatlist-not-scrolling
    height: 350,
  },
  loadingContainer: {
    flex: 1,
    padding: 8,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
  cardContainer: {
    padding: 8,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#929292",
    borderRadius: 10,
    alignItems: "center",
    width: "100%",
    marginBottom: 10,
  },
  button: {
    backgroundColor: "#23769f",
    padding: 12,
    marginTop: 4,
    marginBottom: 10,
    borderRadius: 10,
    margin: 5,
  },
  buttonText: {
    color: "#ffffff",
    textAlign: "center",
    fontWeight: "bold",
  },
});
