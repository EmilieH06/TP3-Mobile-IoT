import Header from "@/components/Header";
import { styles } from "@/styles";
import { View } from "react-native";

export default function Journal() {
  return (
    <View style={styles.app.screen}>
      <Header title="Journal" />
    </View>
  );
}
