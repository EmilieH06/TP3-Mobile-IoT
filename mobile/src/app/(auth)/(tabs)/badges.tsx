import Header from "@/components/Header";
import { styles } from "@/styles";
import { View, TouchableOpacity, Text } from "react-native";
import { router } from "expo-router";

export default function Badges() {
  function onAdd() {
    router.push("/(auth)/badges/registered")
  }

  return (
    <View style={styles.app.screen}>
      <Header title="Badges" />

      <TouchableOpacity style={styles.vaultList.button} onPress={onAdd}>
        <Text style={styles.vaultList.buttonText}>Badges enregistrés</Text>
      </TouchableOpacity>
    </View>
  );
}
