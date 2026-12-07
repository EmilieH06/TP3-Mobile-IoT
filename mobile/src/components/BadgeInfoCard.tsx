import { styles } from "@/styles";
import { Badge } from "@/types/badge";
import { Vault } from "@/types/vault";
import { Text, View } from "react-native";

type Props = {
  badge: Badge;
  vaults: Vault[];
};

export default function BadgeInfoCard({ badge, vaults }: Props) {
  return (
    <View style={styles.vaultCard.container}>
      <Text style={styles.vaultCard.title}>{badge.nom}</Text>
      <Text style={styles.vaultCard.text}>UID : {badge.uid}</Text>
      <Text style={styles.vaultCard.text}>
        État : {badge.actif ? "Actif" : "Inactif"}
      </Text>
      <Text style={styles.vaultCard.text}>Coffres autorisés :</Text>
      {badge.coffres.length === 0 ? (
        <Text style={styles.vaultCard.text}>Aucun coffre autorisé.</Text>
      ) : (
        badge.coffres.map((id) => {
          const vault = vaults.find((vault) => vault.id === id);
          return (
            <Text key={id} style={styles.vaultCard.text}>
              {vault ? vault.nom : `Coffre introuvable (${id})`}
            </Text>
          );
        })
      )}
    </View>
  );
}
