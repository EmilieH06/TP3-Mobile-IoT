import Header from "@/components/Header";
import AvatarPicker from "@/components/AvatarPicker";
import { useAuth } from "@/hooks/useAuth";
import { colors, styles } from "@/styles";
import { useState } from "react";
import {
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Profile() {
  const { appUser, logout, updateUserPassword } = useAuth();

  const [isChangingPassword, setChangePassword] = useState<boolean>(false);
  const [oldPassword, setOldPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmNewPassword, setConfirmNewPassword] = useState<string>("");

  function onPasswordChange() {
    const trimmedOldPassword = oldPassword.trim();
    const trimmedNewPassword = newPassword.trim();
    const trimmedConfirmNewPassword = confirmNewPassword.trim();

    if (
      trimmedOldPassword !== "" ||
      trimmedNewPassword !== "" ||
      trimmedConfirmNewPassword !== ""
    ) {
      if (
        trimmedOldPassword !== "" &&
        trimmedNewPassword !== "" &&
        trimmedConfirmNewPassword !== ""
      ) {
        updateUserPassword(
          trimmedOldPassword,
          trimmedNewPassword,
          trimmedConfirmNewPassword,
        );

        setOldPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
      } else {
        Alert.alert("Votre mot de passe est requis.");
        return;
      }
    }
    setChangePassword(!isChangingPassword);
  }

  return (
    <View style={styles.profile.screen}>
      <Header title={"Mon Profil"} />

      <ScrollView
        // https://reactnative.dev/docs/scrollview#keyboardshouldpersisttaps
        keyboardShouldPersistTaps="handled"
        // https://reactnative.dev/docs/scrollview#automaticallyadjustkeyboardinsets
        automaticallyAdjustKeyboardInsets
      >
        <View style={styles.profile.content}>
          <AvatarPicker />

          <Text style={styles.profile.title}>
            {appUser?.firstName} {appUser?.lastName}
          </Text>

          {isChangingPassword && (
            <View style={styles.profile.form}>
              <TextInput
                value={oldPassword}
                style={styles.profile.input}
                placeholderTextColor={colors.muted}
                placeholder="Ancien mot de passe"
                onChangeText={setOldPassword}
                secureTextEntry={true}
              />
              <TextInput
                value={newPassword}
                style={styles.profile.input}
                placeholderTextColor={colors.muted}
                placeholder="Nouveau mot de passe"
                onChangeText={setNewPassword}
                secureTextEntry={true}
              />
              <TextInput
                value={confirmNewPassword}
                style={styles.profile.input}
                placeholderTextColor={colors.muted}
                placeholder="Confirmation du mot de passe"
                onChangeText={setConfirmNewPassword}
                secureTextEntry={true}
              />
            </View>
          )}
          <TouchableOpacity style={styles.profile.button} onPress={onPasswordChange}>
            <Text style={styles.profile.buttonText}>
              Changer son mot de passe
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.profile.logoutButton} onPress={logout}>
            <Text style={styles.profile.buttonText}>Se déconnecter</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
