import { useAuth } from "@/hooks/useAuth";
import { colors, styles } from "@/styles";
import { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import AvatarPicker from "@/components/AvatarPicker";

export default function Register() {
  const { register } = useAuth();

  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [passwordConfirmation, setPasswordConfirmation] = useState<string>("");

  function onRegister() {
    register(
      firstName.trim(),
      lastName.trim(),
      email.trim(),
      password.trim(),
      passwordConfirmation.trim(),
    );
  }
  return (
    <ScrollView
      style={styles.auth.scroll}
      contentContainerStyle={styles.auth.screen}
      // https://reactnative.dev/docs/scrollview#keyboardshouldpersisttaps
      keyboardShouldPersistTaps="handled"
      // https://reactnative.dev/docs/scrollview#automaticallyadjustkeyboardinsets
      automaticallyAdjustKeyboardInsets
    >
      <Text style={styles.auth.brand}>COFFRE IOT</Text>
      <View style={styles.auth.form}>
        <Text style={styles.auth.heading}>Créer un compte</Text>
        <Text style={styles.auth.subtitle}>
          Quelques détails pour commencer.
        </Text>
        <AvatarPicker />

        <TextInput
          value={firstName}
          style={styles.auth.input}
          placeholderTextColor={colors.muted}
          placeholder="Prénom"
          onChangeText={setFirstName}
        />
        <TextInput
          value={lastName}
          style={styles.auth.input}
          placeholderTextColor={colors.muted}
          placeholder="Nom de famille"
          onChangeText={setLastName}
        />
        <TextInput
          value={email}
          style={styles.auth.input}
          placeholderTextColor={colors.muted}
          placeholder="Adresse courriel"
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          value={password}
          style={styles.auth.input}
          placeholderTextColor={colors.muted}
          placeholder="Mot de passe"
          onChangeText={setPassword}
          secureTextEntry={true}
        />
        <TextInput
          value={passwordConfirmation}
          style={styles.auth.input}
          placeholderTextColor={colors.muted}
          placeholder="Confirmation du mot de passe"
          onChangeText={setPasswordConfirmation}
          secureTextEntry={true}
        />

        <TouchableOpacity
          style={styles.auth.primaryButton}
          onPress={onRegister}
        >
          <Text style={styles.auth.primaryButtonText}>S'inscrire</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
