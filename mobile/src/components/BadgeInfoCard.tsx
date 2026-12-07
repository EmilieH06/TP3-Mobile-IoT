import { useBadge } from "@/hooks/useBadge";
import { colors, styles } from "@/styles";
import { Badge } from "@/types/badge";
import { Vault } from "@/types/vault";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Alert, Text, TouchableOpacity, View } from "react-native";

type Props = {
  badge: Badge;
  vaults: Vault[];
};

export default function BadgeInfoCard({ badge, vaults }: Props) {
  const { deleteBadge } = useBadge();

  function onModify() {
    router.push({
      pathname: "/(auth)/badges/modify/[uid]",
      params: { uid: badge.uid },
    });
  }

  function onDelete() {
    Alert.alert("Supprimer le badge", `Voulez-vous vraiment supprimer le badge de ${badge.nom} ?`, [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => deleteBadge(badge.uid) },
    ]);
  }

  return (
    <View style={styles.vaultCard.container}>
      <Text style={styles.vaultCard.title}>{badge.nom}</Text>
      <Text style={styles.vaultCard.text}>UID : {badge.uid}</Text>
      <Text style={styles.vaultCard.text}>
        État : {badge.actif ? "Actif" : "Inactif"}
      </Text>
      <Text style={styles.vaultCard.text}>Coffres autorisés :</Text>
      <View style={styles.badgeCard.vaults}>
        {badge.coffres.length === 0 && (
          <Text style={styles.vaultCard.text}>Aucun coffre autorisé.</Text>
        )}
        {badge.coffres.map((id) => {
          const vault = vaults.find((vault) => vault.id === id);
          return (
            <View
              key={id}
              style={[styles.badgeCard.vault, !vault && styles.badgeCard.vaultMissing]}
            >
              <MaterialCommunityIcons
                name={vault ? "safe-square-outline" : "alert-circle-outline"}
                color={vault ? colors.primary : colors.danger}
                size={16}
              />
              <Text style={styles.badgeCard.vaultText}>
                {vault ? vault.nom : `Coffre introuvable (${id})`}
              </Text>
            </View>
          );
        })}
      </View>
      <TouchableOpacity style={styles.vaultList.button} onPress={onModify}>
        <Text style={styles.vaultList.buttonText}>Modifier le badge</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.vaultList.button} onPress={onDelete}>
        <Text style={styles.vaultList.buttonText}>Supprimer le badge</Text>
      </TouchableOpacity>
    </View>
  );
}
