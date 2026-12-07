import { useAuth } from "@/hooks/useAuth";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { colors, sizes, styles } from "@/styles";
import { Text, TouchableOpacity, View } from "react-native";
import AvatarOptions from "./AvatarOptions";

type Props = {
  title: string;
  retour?: boolean;
};

export default function Header({ title, retour = false }: Props) {
  const { isAuthenticated } = useAuth();

  function onLogin() {
    router.push({
      pathname: "/login",
    });
  }

  function onVault() {
    if (isAuthenticated) {
      router.push({
        pathname: "/(auth)/(tabs)/vaults",
      });
    }
  }

  function onNavigation() {
    if (retour) {
      router.back();
    } else {
      onVault();
    }
  }

  return (
    <View style={styles.header.container}>
      <TouchableOpacity style={styles.header.homeButton} onPress={onNavigation}>
        <MaterialCommunityIcons
          //https://dev.to/ajmal_hasan/using-react-native-vector-icons-in-react-native-1bem
          //https://pictogrammers.com/library/mdi/
          name={retour ? "arrow-left" : "home"}
          color={colors.primary}
          size={sizes.icon}
        />
      </TouchableOpacity>

      <Text style={styles.header.title}>{title}</Text>

      {isAuthenticated && <AvatarOptions />}
      {!isAuthenticated && (
        <TouchableOpacity
          style={styles.header.loginButton}
          onPress={onLogin}
        >
          <Text style={styles.header.loginButtonText}>Se connecter</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
