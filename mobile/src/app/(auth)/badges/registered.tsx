import BadgeInfoCard from "@/components/BadgeInfoCard";
import { colors, styles } from "@/styles";
import { View, FlatList, ActivityIndicator } from "react-native";
import { useBadge } from "@/hooks/useBadge";
import { Timestamp } from "firebase/firestore";// temporaire //il faut les événements

export default function RegisteredBadges() {
  const {isLoading, badges} = useBadge();

  const event = {state: "Inconnu", 
    horodatage: Timestamp.fromDate(new Date(2026, 10, 29, 17, 0, 50))
  }// temporaire // il faut les événements

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  } else {
    return (
      <View style={styles.app.screen}>
        <FlatList
          data={badges}
          style={styles.vaultList.list}
          keyExtractor={(badge, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.vaultList.cardWrapper}>
              <BadgeInfoCard badge={item} event={event}/>
            </View>
          )}
        />
      </View>
    );
  }
}
