import Header from "@/components/Header";
import BadgeInfoCard from "@/components/BadgeInfoCard";
import { colors, styles } from "@/styles";
import { View, FlatList, ActivityIndicator } from "react-native";
import { useBadge } from "@/hooks/useBadge";

export default function Badges() {
  const {isLoading, badges} = useBadge();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  } else {
    return (
      <View style={styles.app.screen}>
        <Header title="Badges" />

        <FlatList
          data={badges}
          style={styles.vaultList.list}
          keyExtractor={(badge, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.vaultList.cardWrapper}>
              <BadgeInfoCard badge={item}/>
            </View>
          )}
        />
      </View>
    );
  }
}
