import { Stack } from "expo-router";
import { colors, styles } from "@/styles";

export default function AppLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      <Stack.Screen
        name="vaults/[id]"
        options={{
          title: "Détails du coffre",
          headerStyle: styles.navigation.header,
          headerTitleStyle: styles.navigation.headerTitle,
          headerTintColor: colors.primary,
          headerShadowVisible: false,
          //https://stackoverflow.com/questions/75961091/react-native-headerbacktitlevisible-false-not-working-in-expo-sdk-48
          headerBackButtonDisplayMode: "minimal",
        }}
      />

      <Stack.Screen
        name="vaults/modify/[id]"
        options={{
          title: "Modifier le coffre",
          headerStyle: styles.navigation.header,
          headerTitleStyle: styles.navigation.headerTitle,
          headerTintColor: colors.primary,
          headerShadowVisible: false,
          //https://stackoverflow.com/questions/75961091/react-native-headerbacktitlevisible-false-not-working-in-expo-sdk-48
          headerBackButtonDisplayMode: "minimal",
        }}
      />

      <Stack.Screen
        name="vaults/create"
        options={{
          title: "Ajouter un coffre",
          headerStyle: styles.navigation.header,
          headerTitleStyle: styles.navigation.headerTitle,
          headerTintColor: colors.primary,
          headerShadowVisible: false,
          //https://stackoverflow.com/questions/75961091/react-native-headerbacktitlevisible-false-not-working-in-expo-sdk-48
          headerBackButtonDisplayMode: "minimal",
        }}
      />

      <Stack.Screen
        name="badges/registered"
        options={{
          title: "Badges enregistrés",
          headerStyle: styles.navigation.header,
          headerTitleStyle: styles.navigation.headerTitle,
          headerTintColor: colors.primary,
          headerShadowVisible: false,
          //https://stackoverflow.com/questions/75961091/react-native-headerbacktitlevisible-false-not-working-in-expo-sdk-48
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="badges/unknown"
        options={{
          title: "Badges inconnus",
          headerStyle: styles.navigation.header,
          headerTitleStyle: styles.navigation.headerTitle,
          headerTintColor: colors.primary,
          headerShadowVisible: false,
          //https://stackoverflow.com/questions/75961091/react-native-headerbacktitlevisible-false-not-working-in-expo-sdk-48
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="badges/modify/[id]"
        options={{
          title: "Modifier le badge",
          headerStyle: styles.navigation.header,
          headerTitleStyle: styles.navigation.headerTitle,
          headerTintColor: colors.primary,
          headerShadowVisible: false,
          //https://stackoverflow.com/questions/75961091/react-native-headerbacktitlevisible-false-not-working-in-expo-sdk-48
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="badges/registering/[id]"
        options={{
          title: "Enregistrer le badge",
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
