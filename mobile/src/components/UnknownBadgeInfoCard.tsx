import { styles } from "@/styles";
import { UnknownBadge } from "@/types/badge";
import { Text, View } from "react-native";

type Props = {
  badge: UnknownBadge;
};

export default function UnknownBadgeInfoCard({ badge }: Props) {
  return (
    <View style={styles.vaultCard.container}>
      <Text style={styles.vaultCard.title}>UID : {badge.uid}</Text>
      <Text style={styles.vaultCard.text}>Dernière tentative : {badge.time}</Text>
    </View>
  );
}
