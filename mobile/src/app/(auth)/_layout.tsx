import { Stack } from "expo-router";
import { colors, styles } from "@/styles";

export default function AppLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      <Stack.Screen
        name="profile"
        options={{
          title: "Profil",
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="badges/assign/[uid]"
        options={{
          title: "Assigner le badge",
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="badges/modify/[uid]"
        options={{
          title: "Modifier le badge",
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="vaults/[id]"
        options={{
          title: "Détails du coffre",
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="vaults/modify/[id]"
        options={{
          title: "Modifier le coffre",
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="vaults/create"
        options={{
          title: "Ajouter un coffre",
          headerShown: false,
        }}
      />
    </Stack>
  );
}
