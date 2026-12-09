import FilterChip from "@/components/FilterChip";
import Header from "@/components/Header";
import JournalEventCard from "@/components/JournalEventCard";
import { useAuth } from "@/hooks/useAuth";
import { useJournal } from "@/hooks/useJournal";
import { useVault } from "@/hooks/useVault";
import { colors, styles } from "@/styles";
import { eventTypes, JournalEvent } from "@/types/journal";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, RefreshControl, ScrollView, Text, View } from "react-native";

export default function Journal() {
  const { appUser } = useAuth();
  const { loadEvents } = useJournal();
  const { vaults } = useVault();
  const [events, setEvents] = useState<JournalEvent[]>([]);
  const [vaultFilter, setVaultFilter] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function refreshEvents() {
    setRefreshing(true);
    try {
      setEvents(await loadEvents(vaultFilter, typeFilter));
      setErrorMessage(null);
    } catch (error) {
      console.error("Erreur lors du chargement du journal.", error);
      setErrorMessage("Impossible de charger le journal.");
      Alert.alert("Impossible de charger le journal.");
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    if (!appUser?.id) return;
    let actif = true;
    setIsLoading(true);

    loadEvents(vaultFilter, typeFilter)
      .then((result) => {
        if (actif) {
          setEvents(result);
          setErrorMessage(null);
        }
      })
      .catch((error) => {
        if (actif) {
          console.error("Erreur lors du chargement du journal.", error);
          setErrorMessage("Impossible de charger le journal.");
          Alert.alert("Impossible de charger le journal.");
        }
      })
      .finally(() => {
        if (actif) setIsLoading(false);
      });

    return () => {
      actif = false;
    };
  }, [appUser, vaultFilter, typeFilter]);

  return (
    <View style={styles.app.screen}>
      <Header title="Journal" />
      <Text style={styles.vaultCard.title}>Coffre</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.journal.filters}>
        <FilterChip label="Tous" selected={vaultFilter === null} onPress={() => setVaultFilter(null)} />
        {vaults.map((vault) => (
          <FilterChip
            key={vault.id}
            label={vault.nom}
            selected={vaultFilter === vault.id}
            onPress={() => setVaultFilter(vault.id ?? null)}
          />
        ))}
      </ScrollView>
      <Text style={styles.vaultCard.title}>Type d’événement</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.journal.filters}>
        <FilterChip label="Tous" selected={typeFilter === null} onPress={() => setTypeFilter(null)} />
        {eventTypes.map((eventType) => (
          <FilterChip
            key={eventType.value}
            label={eventType.label}
            selected={typeFilter === eventType.value}
            onPress={() => setTypeFilter(eventType.value)}
          />
        ))}
      </ScrollView>
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={events}
          style={styles.vaultList.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshEvents} />}
          keyExtractor={(event) => event.id}
          ListEmptyComponent={
            <Text style={styles.vaultCard.text}>{errorMessage ?? "Aucun événement."}</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.vaultList.cardWrapper}>
              <JournalEventCard
                event={item}
                vaultName={vaults.find((vault) => vault.id === item.vaultId)?.nom ?? `Coffre introuvable (${item.vaultId})`}
              />
            </View>
          )}
        />
      )}
    </View>
  );
}
