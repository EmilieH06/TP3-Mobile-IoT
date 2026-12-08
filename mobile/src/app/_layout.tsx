import { AuthContextProvider } from "@/contexts/AuthContext";
import { BadgeContextProvider } from "@/contexts/BadgeContext";
import { JournalContextProvider } from "@/contexts/JournalContext";
import { VaultContextProvider } from "@/contexts/VaultContext";
import { BadgeContextProvider } from "@/contexts/BadgeContext";
import { useAuth } from "@/hooks/useAuth";
import { colors, styles } from "@/styles";
import { Stack, router, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

function MainLayout() {
  const { isAuthenticated } = useAuth();
  // https://docs.expo.dev/router/reference/hooks/#usesegments
  const rootSegment = useSegments()[0];

  useEffect(() => {
    if (isAuthenticated === undefined) {
      return;
    } else if (isAuthenticated && rootSegment !== "(auth)") {
      //https://github.com/vercel/next.js/discussions/51527
      router.replace("/(auth)/(tabs)");
    } else if (!isAuthenticated && rootSegment === "(auth)") {
      router.replace("/login");
    }
  }, [isAuthenticated, rootSegment]);

  if (isAuthenticated === undefined) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  return (
    <Stack>
      <Stack.Screen
        name="(auth)"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="login"
        options={{
          title: "Connexion",
          headerStyle: styles.navigation.header,
          headerTitleStyle: styles.navigation.headerTitle,
          headerTintColor: colors.primary,
          headerShadowVisible: false,
          //https://stackoverflow.com/questions/75961091/react-native-headerbacktitlevisible-false-not-working-in-expo-sdk-48
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="register"
        options={{
          title: "S'inscrire",
          headerStyle: styles.navigation.header,
          headerTitleStyle: styles.navigation.headerTitle,
          headerTintColor: colors.primary,
          headerShadowVisible: false,
          //https://stackoverflow.com/questions/75961091/react-native-headerbacktitlevisible-false-not-working-in-expo-sdk-48
          headerBackButtonDisplayMode: "minimal",
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthContextProvider>
      <VaultContextProvider>
        <BadgeContextProvider>
          <JournalContextProvider>
            <SafeAreaView style={styles.app.safeArea} edges={["top"]}>
              <SafeAreaProvider>
                <StatusBar style="dark" />
                <MainLayout />
              </SafeAreaProvider>
            </SafeAreaView>
          </JournalContextProvider>
        </BadgeContextProvider>
      </VaultContextProvider>
    </AuthContextProvider>
  );
}
