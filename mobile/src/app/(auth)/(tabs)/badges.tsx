import Header from "@/components/Header";
import { styles } from "@/styles";
import { View, TouchableOpacity, Text } from "react-native";
import { router } from "expo-router";

export default function Badges() {
  function onRegistered() {
    router.push("/(auth)/badges/registered")
  }
  function onUnknown() {
    router.push("/(auth)/badges/unknown")
  }

  return (
    <View style={styles.app.screen}>
      <Header title="Badges" />

      <TouchableOpacity style={styles.vaultList.button} onPress={onRegistered}>
        <Text style={styles.vaultList.buttonText}>Badges enregistrés</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.vaultList.button} onPress={onUnknown}>
        <Text style={styles.vaultList.buttonText}>Badges inconnus</Text>
      </TouchableOpacity>
    </View>
  );
}
