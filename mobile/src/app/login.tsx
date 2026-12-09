import { useAuth } from "@/hooks/useAuth";
import { colors, styles } from "@/styles";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function Login() {
  const { login } = useAuth();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  function onLogin() {
    login(email.trim(), password.trim());
  }

  function onRegister() {
    router.push({
      pathname: "/register",
    });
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
        <Text style={styles.auth.heading}>Bon retour</Text>
        <Text style={styles.auth.subtitle}>
          Connectez-vous pour retrouver vos coffres.
        </Text>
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

        <TouchableOpacity style={styles.auth.primaryButton} onPress={onLogin}>
          <Text style={styles.auth.primaryButtonText}>Se connecter</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.auth.secondaryButton}
          onPress={onRegister}
        >
          <Text style={styles.auth.secondaryButtonText}>Créer un compte</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
