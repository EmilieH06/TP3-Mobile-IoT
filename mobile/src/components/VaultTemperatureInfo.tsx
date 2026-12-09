import { styles } from "@/styles";
import { Text, View } from "react-native";
import type { Temperature } from "../types/vault";

type Props = {
  temperature: Temperature;
};

export default function VaultTemperatureInfo({ temperature }: Props) {
  return (
    <View style={styles.temperature.container}>
      <Text style={styles.temperature.text}>
        Température : {temperature.temperature} °C
      </Text>

      <Text style={styles.temperature.text}>
        Heure : {temperature.time}
      </Text>

      {temperature.outOfRange && (
        <Text style={styles.temperature.danger}>
          Température hors limites!
        </Text>
      )}
    </View>
  );
}
