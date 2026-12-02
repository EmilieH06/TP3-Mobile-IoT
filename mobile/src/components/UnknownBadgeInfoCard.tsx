import { Text, View, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { styles } from "@/styles";
import { Timestamp } from "firebase/firestore";

type Props = {
  badge: {
    badge: string,
    //https://firebase.google.com/docs/firestore/pipelines/functions/timestamp-functions?hl=fr
    //https://stackoverflow.com/questions/34718668/firebase-timestamp-to-date-and-time
    horodatage: Timestamp
  };
};

export default function UnknownBadgeInfoCard({ badge }: Props) {
  async function onRegistering() {
    router.push({
      pathname: "/(auth)/badges/registering/[id]",
      params: { id: badge!.badge! },
    })
  }

  return (
    <View style={styles.vaultCard.container}>
      <Text style={styles.vaultCard.title}>
        Id: {badge.badge}
      </Text>
      <Text 
        style={styles.vaultForm.label}
        //https://firebase.google.com/docs/firestore/pipelines/functions/timestamp-functions?hl=fr
        //https://stackoverflow.com/questions/34718668/firebase-timestamp-to-date-and-time
      >
        Dernière tentative: {badge.horodatage.toDate().toLocaleString("fr-CA")}
      </Text>
      <TouchableOpacity
        style={styles.vaultForm.addButton}
        onPress={onRegistering}
      >
        <Text style={styles.vaultList.buttonText}>Enregistrer ce badge</Text>
      </TouchableOpacity>
    </View>
  );
}
