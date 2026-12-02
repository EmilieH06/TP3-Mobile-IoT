import { Text, View, ActivityIndicator, TouchableOpacity, Alert } from "react-native";
import { useState } from "react";
import { useVault } from "@/hooks/useVault";
import { useBadge } from "@/hooks/useBadge";
import { router } from "expo-router";
import { colors, styles } from "@/styles";
import BadgeForm from "@/components/BadgeForm";
import { useLocalSearchParams } from "expo-router";

export default function UnknownBadgeInfoCard() {
  const { addBadge } = useBadge();
  const { vaults: availableVaults } = useVault();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [name, setName] = useState<string>("");
  const [vaults, setVaults] = useState<string[]>([]);

  const [isLoading, setIsLoading] = useState(false);

  const toggleVault = (id: string) => {
    if (vaults.includes(id)) {
      setVaults(prev => prev.filter(v => v !== id));
    } else {
      setVaults(prev => [...prev, id]);
    }
  };

  async function onAdd() {
    if (name === "") {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }
    if (vaults.length == 0) {
      Alert.alert("Erreur", "Veuillez sélectionner un coffre.");
      return;
    }
    
    setIsLoading(true);
    try {
      const active = true;
      await addBadge(id, name, vaults, active);
      router.back();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <View style={styles.vaultCard.container}>
      <BadgeForm
        name={name}
        setName={setName}
        vaults={vaults}
        toggleVault={toggleVault}
        availableVaults={availableVaults}
      />
      
      {isLoading ? (
        <ActivityIndicator color={colors.white} />
          ) : (
        <TouchableOpacity style={styles.vaultList.button} onPress={onAdd}>
          <Text style={styles.vaultList.buttonText}>Enregistrer</Text>
        </TouchableOpacity> 
      )}
    </View>
  );
}
