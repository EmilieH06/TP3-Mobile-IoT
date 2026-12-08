
import Header from "@/components/Header";
import { useVault } from "@/hooks/useVault";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { colors, sizes, styles } from "@/styles";

export default function ModifyVault() {
  const { modifyVault, getVaultById } = useVault();
  const { id } = useLocalSearchParams<{ id: string }>();
  const vault = getVaultById(id);

  const [nameInput, setName] = useState<string>();
  const [codeInput, setCode] = useState<string>();
  const [tempMinInput, setTempMin] = useState<string>();
  const [tempMaxInput, setTempMax] = useState<string>();

  const [isLoading, setIsLoading] = useState(false);

  const name = nameInput ?? vault?.nom ?? "";
  const code = codeInput ?? vault?.code ?? "";
  const tempMin = tempMinInput ?? (vault ? String(vault.tempMin) : "");
  const tempMax = tempMaxInput ?? (vault ? String(vault.tempMax) : "");

  async function onModifyVault() {
    if (
      name === "" ||
      code === "" ||
      tempMin.trim() === "" ||
      tempMax.trim() === ""
    ) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }
    
    if (!Number.isFinite(Number(tempMin)) || !Number.isFinite(Number(tempMax))) {
      Alert.alert("Erreur", "Les températures doivent être des nombres.");
      return;
    }

    setIsLoading(true);
    try {
      const modified = await modifyVault(id, name, code, Number(tempMin), Number(tempMax));
      if (modified) router.back();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <View style={styles.vaultForm.scroll}>
      <Header title="Modifier le coffre" retour />
      <ScrollView
        style={styles.vaultForm.scroll}
        contentContainerStyle={styles.vaultForm.screen}
        // https://reactnative.dev/docs/scrollview#keyboardshouldpersisttaps
        keyboardShouldPersistTaps="handled"
        // https://reactnative.dev/docs/scrollview#automaticallyadjustkeyboardinsets
        automaticallyAdjustKeyboardInsets
      >
        <View style={styles.vaultForm.card}>
          <View style={styles.vaultForm.content}>
            <Text style={styles.vaultForm.label}>Nom du coffre</Text>
            <TextInput
              value={name}
              style={styles.vaultForm.input}
              placeholder="Nom du coffre"
              placeholderTextColor={colors.muted}
              onChangeText={setName}
            />

            <Text style={styles.vaultForm.label}>Code d'ouverture</Text>
            <TextInput
              value={code}
              style={styles.vaultForm.input}
              placeholder="4 chiffres"
              placeholderTextColor={colors.muted}
              onChangeText={setCode}
              maxLength={4}
            />

            <Text style={styles.vaultForm.label}>Température minimale (°C)</Text>
            <TextInput
              value={tempMin}
              style={styles.vaultForm.input}
              placeholder="Température minimale"
              placeholderTextColor={colors.muted}
              onChangeText={setTempMin}
            />

            <Text style={styles.vaultForm.label}>Température maximale (°C)</Text>
            <TextInput
              value={tempMax}
              style={styles.vaultForm.input}
              placeholder="Température maximale"
              placeholderTextColor={colors.muted}
              onChangeText={setTempMax}
            />

            <TouchableOpacity
              style={styles.vaultForm.modifyButton}
              onPress={onModifyVault}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <MaterialCommunityIcons
                  name="check"
                  color={colors.white}
                  size={sizes.icon}
                />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
