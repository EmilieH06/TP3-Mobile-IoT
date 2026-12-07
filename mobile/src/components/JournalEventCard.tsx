import { colors, sizes, styles } from "@/styles";
import { eventTypes, JournalEvent } from "@/types/journal";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";

type Props = {
  event: JournalEvent;
  vaultName: string;
};

export default function JournalEventCard({ event, vaultName }: Props) {
  const eventType = eventTypes.find((eventType) => eventType.value === event.type);
  if (!eventType) return null;

  return (
    <View style={[styles.vaultCard.container, styles.journal.card]}>
      <MaterialCommunityIcons name={eventType.icon} color={eventType.color} size={sizes.icon} />
      <View style={styles.journal.content}>
        <Text style={[styles.vaultCard.title, { color: eventType.color }]}>{eventType.label}</Text>
        <Text style={styles.vaultCard.text}>Coffre : {vaultName}</Text>
        {event.badgeLabel && <Text style={styles.vaultCard.text}>Badge : {event.badgeLabel}</Text>}
        <Text style={styles.vaultCard.text}>{event.time}</Text>
      </View>
    </View>
  );
}
