import BadgeInfoCard from "@/components/BadgeInfoCard";
import Header from "@/components/Header";
import { useBadge } from "@/hooks/useBadge";
import { useVault } from "@/hooks/useVault";
import { colors, styles } from "@/styles";
import { useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from "react-native";

export default function Badges() {
  const { badges, isLoading, errorMessage, loadBadges } = useBadge();
  const { vaults, isLoading: vaultsLoading, loadVaults } = useVault();
  const [refreshing, setRefreshing] = useState(false);

  async function refreshBadges() {
    setRefreshing(true);
    try {
      await Promise.all([loadBadges(), loadVaults()]);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <View style={styles.app.screen}>
      <Header title="Badges" />
      {isLoading || vaultsLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={badges}
          style={styles.vaultList.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refreshBadges} />
          }
          keyExtractor={(badge) => badge.uid}
          ListEmptyComponent={
            <Text style={styles.vaultCard.text}>
              {errorMessage ?? "Aucun badge enregistré."}
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.vaultList.cardWrapper}>
              <BadgeInfoCard badge={item} vaults={vaults} />
            </View>
          )}
        />
      )}
    </View>
  );
}
