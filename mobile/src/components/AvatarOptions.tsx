import { useAuth } from "@/hooks/useAuth";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { colors, sizes, styles } from "@/styles";
import { Image, Text, TouchableOpacity, View } from "react-native";

export default function AvatarOptions() {
  const { logout, appUserAvatar } = useAuth();

  const [isOpen, setOpen] = useState(false);

  function onVaults() {
    setOpen(false);

    router.push({
      pathname: "/(auth)/(tabs)/vaults",
    });
  }

  function onBadges() {
    setOpen(false);

    router.push({
      pathname: "/(auth)/(tabs)/badges",
    });
  }

  function onJournal() {
    setOpen(false);

    router.push({
      pathname: "/(auth)/(tabs)/journal",
    });
  }

  function onProfile() {
    setOpen(false);

    router.push({
      pathname: "/(auth)/(tabs)/profile",
    });
  }

  function onLogout() {
    setOpen(false);
    logout();
  }

  return (
    <View>
      <TouchableOpacity onPress={() => setOpen(!isOpen)}>
        {appUserAvatar?.avatar && (
          <Image
            //https://reactnative.dev/docs/image
            source={{ uri: appUserAvatar.avatar }}
            style={styles.avatar.image}
          />
        )}
        {!appUserAvatar?.avatar && (
          <MaterialCommunityIcons
            //https://dev.to/ajmal_hasan/using-react-native-vector-icons-in-react-native-1bem
            //https://pictogrammers.com/library/mdi/
            name="account-circle"
            color={colors.primary}
            size={sizes.icon}
            style={styles.avatar.icon}
          />
        )}
      </TouchableOpacity>

      {isOpen && (
        <View style={styles.menu.popup}>
          <TouchableOpacity style={styles.menu.item} onPress={onVaults}>
            <Text style={styles.menu.label}>Mes coffres</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menu.item} onPress={onBadges}>
            <Text style={styles.menu.label}>Mes badges</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menu.item} onPress={onJournal}>
            <Text style={styles.menu.label}>Mon journal</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menu.item} onPress={onProfile}>
            <Text style={styles.menu.label}>Mon profil</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menu.item} onPress={onLogout}>
            <Text style={[styles.menu.label, styles.menu.logout]}>
              Déconnexion
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
