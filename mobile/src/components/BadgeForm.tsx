import { Checkbox } from "expo-checkbox";
import { Vault } from "@/types/vault";
import {
  Text,
  TextInput,
  View,
  Switch,
} from "react-native";
import { colors, styles } from "@/styles";

type BadgeFormProps = {
  name: string;
  active?: boolean | undefined;
  vaults: string[];
  availableVaults: Vault[];
  setName: (name: string) => void;
  setActive?: (active: boolean) => void;
  toggleVault: (id: string) => void;
};

export default function BadgeForm({
  name,
  active,
  vaults,
  availableVaults,
  setName,
  setActive,
  toggleVault,
}: BadgeFormProps) {
  return (
    <View> 
      <Text style={styles.vaultForm.label}>Nom d&apos;utilisateur</Text>
        <TextInput
          value={name}
          style={styles.vaultForm.input}
          placeholder="Nom d'utilisateur"
          placeholderTextColor={colors.muted}
          onChangeText={setName}
        />

        {active != undefined && (
          <View>
            <Text style={styles.vaultForm.label}>Activité du badge</Text>
            <View style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: 12,
            }}>
              <Text>
                {active ? "Actif" : "Inactif"}
              </Text>
              <Switch
                //https://reactnative.dev/docs/switch
                value={active}
                onValueChange={setActive}
                trackColor={{
                  false: "#cbd5E1",
                  true: colors.primary,
                }}
                thumbColor={active ? "cbd5E1" : colors.primary}
                ios_backgroundColor="#cbd5E1"
              />
            </View>
          </View>
        )}

        <Text style={styles.vaultForm.label}>Coffres associés aux badges</Text>
        {availableVaults.map((vault) => (
          <View
            key={vault.id}
            style={styles.vaultForm.badgeAvailableVaultForm}
          >
            <View>
              <Text style={styles.vaultForm.label}>{vault.id}</Text>
              <Text style={styles.vaultForm.content}>{vault.nom}</Text>
            </View>
            <Checkbox
              //https://docs.expo.dev/versions/latest/sdk/checkbox/
              style={styles.vaultForm.checkbox}
              value={vaults.includes(vault.id!)}
              onValueChange={() => toggleVault(vault.id!)}
              color={colors.primary}
            />
          </View>
        ))}
    </View>
  );
}