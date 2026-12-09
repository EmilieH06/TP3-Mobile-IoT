import { useAuth } from "@/hooks/useAuth";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, sizes, styles } from "@/styles";
import { Image, TouchableOpacity, View } from "react-native";

export default function AvatarPicker() {
  const { appUserAvatar,  changeAvatar } = useAuth();

  function onAvatarChange() {
    changeAvatar();
  }

  return (
    <View style={styles.avatar.pickerContainer}>
      <TouchableOpacity onPress={onAvatarChange}>
        {appUserAvatar?.avatar && (
          <Image
            //https://reactnative.dev/docs/image
            source={{ uri: appUserAvatar.avatar }}
            style={styles.avatar.pickerImage}
          />
        )}
        {!appUserAvatar?.avatar && (
          <MaterialCommunityIcons
            //https://dev.to/ajmal_hasan/using-react-native-vector-icons-in-react-native-1bem
            //https://pictogrammers.com/library/mdi/
            name="account-circle"
            color={colors.primary}
            size={sizes.avatar}
            style={styles.avatar.pickerIcon}
          />
        )}
      </TouchableOpacity>
    </View>
  );
}
