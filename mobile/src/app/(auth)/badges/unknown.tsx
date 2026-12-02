import UnknownBadgeInfoCard from "@/components/UnknownBadgeInfoCard";
import { colors, styles } from "@/styles";
import { Timestamp } from "firebase/firestore";//a enlever quand il y aura les événements
import { View, FlatList, ActivityIndicator } from "react-native";
import { useEffect, useState } from "react";

//A enlever quand il y aura les événements
type Badge = {
  badge: string,
  //https://firebase.google.com/docs/firestore/pipelines/functions/timestamp-functions?hl=fr
  //https://stackoverflow.com/questions/34718668/firebase-timestamp-to-date-and-time
  horodatage: Timestamp
}
//

export default function UnknownBadges() {
  //const {isLoading, badges} = useBadge(); //useEvent
  //Badges inconnus (BADGE_INCONNU) non enregistrés, pas de doublons, et avec la date de la dernière tentative

  //Temporaire en attendant les évènements
  const isLoading = false;

  //https://firebase.google.com/docs/firestore/pipelines/functions/timestamp-functions?hl=fr
  //https://stackoverflow.com/questions/34718668/firebase-timestamp-to-date-and-time
  const badge1: Badge = {badge: "64672757", horodatage: Timestamp.fromDate(new Date(2026, 10, 29, 17, 0, 50))}
  const badge2: Badge = {badge: "67424483", horodatage: Timestamp.fromDate(new Date(2026, 10, 29, 17, 0, 0))}
  const badge3: Badge = {badge: "67424483", horodatage: Timestamp.fromDate(new Date(2026, 10, 30, 17, 0, 30))}

  const badgeUids: Badge[] = [badge1, badge2, badge3]
  
  const [uniqueBadges, setUniqueBadges] = useState<Badge[]>([]);

  useEffect(() => {
    const unique: Badge[] = [];

    badgeUids.forEach((badge) => {
      const exists = unique.find(b => b.badge === badge.badge);

      if (!exists) {
        unique.push(badge);
      } else if (badge.horodatage.seconds > exists.horodatage.seconds) {
        unique[unique.indexOf(exists)] = badge;
      }
    });

    unique.sort((a, b) =>
      b.horodatage.seconds - a.horodatage.seconds
    );

    setUniqueBadges(unique);
  }, []);
  //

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
          data={uniqueBadges}
          style={styles.vaultList.list}
          keyExtractor={(badge, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.vaultList.cardWrapper}>
              <UnknownBadgeInfoCard badge={item}/>
            </View>
          )}
        />
      </View>
    );
  }
}
