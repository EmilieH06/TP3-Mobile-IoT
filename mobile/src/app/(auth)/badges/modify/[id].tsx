
import { useBadge } from "@/hooks/useBadge";
import { useVault } from "@/hooks/useVault";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Checkbox } from "expo-checkbox";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Switch,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { colors, sizes, styles } from "@/styles";

export default function ModifyBadge() {
  const { modifyBadge, deleteBadge } = useBadge();
  const { vaults: availableVaults } = useVault();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [name, setName] = useState<string>("");
  const [active, setActive] = useState<boolean>(false);
  const [vaults, setVaults] = useState<string[]>([]);

  const [isLoading, setIsLoading] = useState(false);

  const toggleVault = (id: string) => {
    if (vaults.includes(id)) {
      setVaults(prev => prev.filter(v => v !== id));
    } else {
      setVaults(prev => [...prev, id]);
    }
  };

  async function onModifyBadge() {
    if (name === "") {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }
    
    setIsLoading(true);
    try {
      await modifyBadge(id, name, vaults, active);
      router.back();
    } finally {
      setIsLoading(false);
    }
  }

  async function onDeleteBadge() {
    //https://reactnative.dev/docs/0.81/alert
    Alert.alert(
      "Supprimer le badge",
      "Voulez-vous supprimer ce badge?",
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            setIsLoading(true);

            try {
              await deleteBadge(id);
              router.back();
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  }

  return (
    <ScrollView
      style={styles.vaultForm.scroll}
      contentContainerStyle={styles.vaultForm.screen}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <View style={styles.vaultForm.card}>
        <View style={styles.vaultForm.content}>
          <Text style={styles.vaultForm.label}>Nom d&apos;utilisateur</Text>
          <TextInput
            value={name}
            style={styles.vaultForm.input}
            placeholder="Nom d'utilisateur"
            placeholderTextColor={colors.muted}
            onChangeText={setName}
          />

          <Text style={styles.vaultForm.label}>Activité du badge</Text>
          <View style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 12,
          }}>
            <Text>
              {active ? "Actif" : "Inactif"}
            </Text>

            <Switch
              //https://reactnative.dev/docs/switch
              value={active}
              onValueChange={setActive}
              trackColor={{
                false: "#cbd5E1",
                true: colors.primary,
              }}
              thumbColor={active ? "cbd5E1" : colors.primary}
              ios_backgroundColor="#cbd5E1"
            />
          </View>

          <Text style={styles.vaultForm.label}>Coffres associés aux badges</Text>
          {availableVaults.map((vault) => (
            <View
              key={vault.id}
              style={styles.vaultForm.badgeAvailableVaultForm}
            >
              <View>
                <Text style={styles.vaultForm.label}>{vault.id}</Text>
                <Text style={styles.vaultForm.content}>{vault.nom}</Text>
              </View>
              <Checkbox
                //https://docs.expo.dev/versions/latest/sdk/checkbox/
                style={styles.vaultForm.checkbox}
                value={vaults.includes(vault.id!)}
                onValueChange={() => toggleVault(vault.id!)}
                color={colors.primary}
              />
            </View>
          ))}

          <TouchableOpacity
            style={styles.vaultForm.modifyButton}
            onPress={onModifyBadge}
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
          <TouchableOpacity
            style={styles.vaultForm.deleteButton}
            onPress={onDeleteBadge}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <MaterialCommunityIcons
                name="trash-can"
                color={colors.white}
                size={sizes.icon}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
