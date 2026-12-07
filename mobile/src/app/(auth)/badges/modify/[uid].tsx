import Header from "@/components/Header";
import { useBadge } from "@/hooks/useBadge";
import { useVault } from "@/hooks/useVault";
import { colors, sizes, styles } from "@/styles";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function ModifyBadge() {
  const { uid } = useLocalSearchParams<{ uid: string }>();
  const { badges, updateBadge } = useBadge();
  const { vaults, isLoading: vaultsLoading, getVaultById } = useVault();
  const badge = badges.find((badge) => badge.uid === uid);
  const [name, setName] = useState(badge?.nom ?? "");
  const [selectedVaults, setSelectedVaults] = useState<string[]>(
    badge?.coffres.filter((id) => getVaultById(id)) ?? [],
  );
  const [active, setActive] = useState(badge?.actif ?? true);
  const [isLoading, setIsLoading] = useState(false);

  function toggleVault(id: string | undefined) {
    if (!id) {
      Alert.alert("Erreur", "Ce coffre ne possède pas d'identifiant.");
      return;
    }
    setSelectedVaults((current) =>
      current.includes(id) ? current.filter((vaultId) => vaultId !== id) : [...current, id],
    );
  }

  async function onModifyBadge() {
    setIsLoading(true);
    try {
      const modified = await updateBadge(uid, name, selectedVaults, active);
      if (modified) router.back();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <View style={styles.vaultForm.scroll}>
      <Header title="Modifier le badge" retour />
      <ScrollView
        style={styles.vaultForm.scroll}
        contentContainerStyle={styles.vaultForm.screen}
        // https://reactnative.dev/docs/scrollview#keyboardshouldpersisttaps
        keyboardShouldPersistTaps="handled"
        // https://reactnative.dev/docs/scrollview#automaticallyadjustkeyboardinsets
        automaticallyAdjustKeyboardInsets
      >
        {!badge ? (
          <Text style={styles.vaultCard.text}>Badge introuvable. Retournez à la liste des badges.</Text>
        ) : (
        <View style={styles.vaultForm.card}>
          <Text style={styles.vaultForm.label}>UID : {uid}</Text>
          <Text style={styles.vaultForm.label}>Nom de la personne</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            style={styles.vaultForm.input}
            placeholder="Nom de la personne"
            placeholderTextColor={colors.muted}
            editable={!isLoading}
          />
          <Text style={styles.vaultForm.label}>Coffres autorisés</Text>
          {vaultsLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : vaults.length === 0 ? (
            <Text style={styles.vaultCard.text}>
              Aucun coffre enregistré. Ajoutez un coffre avant de modifier ce badge.
            </Text>
          ) : (
            vaults.map((vault) => {
              const checked = selectedVaults.find((id) => id === vault.id) !== undefined;
              return (
                <TouchableOpacity
                  key={vault.id}
                  style={[styles.vaultForm.input, styles.badgeForm.checkbox]}
                  onPress={() => toggleVault(vault.id)}
                  disabled={isLoading}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked }}
                  accessibilityLabel={vault.nom}
                >
                  <MaterialCommunityIcons
                    name={checked ? "checkbox-marked" : "checkbox-blank-outline"}
                    color={colors.primary}
                    size={sizes.icon}
                  />
                  <Text style={[styles.vaultCard.text, styles.badgeForm.checkboxLabel]}>
                    {vault.nom}
                  </Text>
                </TouchableOpacity>
              );
            })
          )}
          <Text style={styles.vaultForm.label}>État</Text>
          <TouchableOpacity
            style={[styles.vaultForm.input, styles.badgeForm.checkbox]}
            onPress={() => setActive(!active)}
            disabled={isLoading}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: active }}
            accessibilityLabel="Badge actif"
          >
            <MaterialCommunityIcons
              name={active ? "checkbox-marked" : "checkbox-blank-outline"}
              color={colors.primary}
              size={sizes.icon}
            />
            <Text style={[styles.vaultCard.text, styles.badgeForm.checkboxLabel]}>
              Badge actif
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.vaultForm.addButton}
            onPress={onModifyBadge}
            disabled={isLoading || vaultsLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.vaultList.buttonText}>Enregistrer les modifications</Text>
            )}
          </TouchableOpacity>
        </View>
        )}
      </ScrollView>
    </View>
  );
}
