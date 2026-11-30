import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, sizes, styles } from "@/styles";
import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarHideOnKeyboard: true,
        tabBarStyle: styles.navigation.tabBar,
        tabBarLabelStyle: styles.navigation.tabLabel,
        headerStyle: styles.navigation.header,
        headerTitleStyle: styles.navigation.headerTitle,
        headerTintColor: colors.primary,
      }}
    >
      <Tabs.Screen
        name="vaults"
        options={{
          title: "Coffres",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons
              //https://dev.to/ajmal_hasan/using-react-native-vector-icons-in-react-native-1bem
              //https://pictogrammers.com/library/mdi/
              name="key-variant"
              color={typeof color === "string" ? color : colors.primary}
              size={sizes.icon}
            />
          ),
          headerShown: false,
        }}
      />

      <Tabs.Screen
        name="badges"
        options={{
          title: "Badges",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons
              //https://dev.to/ajmal_hasan/using-react-native-vector-icons-in-react-native-1bem
              //https://pictogrammers.com/library/mdi/
              name="badge-account"
              color={typeof color === "string" ? color : colors.primary}
              size={sizes.icon}
            />
          ),
          headerShown: false,
        }}
      />

      <Tabs.Screen
        name="journal"
        options={{
          title: "Journal",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons
              //https://dev.to/ajmal_hasan/using-react-native-vector-icons-in-react-native-1bem
              //https://pictogrammers.com/library/mdi/
              name="notebook"
              color={typeof color === "string" ? color : colors.primary}
              size={sizes.icon}
            />
          ),
          headerShown: false,
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profil",
          //https://www.geeksforgeeks.org/react-native/how-to-add-icons-at-the-bottom-of-tab-navigation-in-react-native/
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons
              //https://dev.to/ajmal_hasan/using-react-native-vector-icons-in-react-native-1bem
              //https://pictogrammers.com/library/mdi/
              name="account"
              color={typeof color === "string" ? color : colors.primary}
              size={sizes.icon}
            />
          ),
          headerShown: false,
        }}
      />
    </Tabs>
  );
}
