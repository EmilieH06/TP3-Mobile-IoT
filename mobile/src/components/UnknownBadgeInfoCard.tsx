import { styles } from "@/styles";
import { UnknownBadge } from "@/types/badge";
import { router } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

type Props = {
  badge: UnknownBadge;
};

export default function UnknownBadgeInfoCard({ badge }: Props) {
  function onAssign() {
    router.push({
      pathname: "/(auth)/badges/assign/[uid]",
      params: { uid: badge.uid },
    });
  }

  return (
    <View style={styles.vaultCard.container}>
      <Text style={styles.vaultCard.title}>UID : {badge.uid}</Text>
      <Text style={styles.vaultCard.text}>Dernière tentative : {badge.time}</Text>
      <TouchableOpacity style={styles.vaultList.button} onPress={onAssign}>
        <Text style={styles.vaultList.buttonText}>Assigner le badge</Text>
      </TouchableOpacity>
    </View>
  );
}
