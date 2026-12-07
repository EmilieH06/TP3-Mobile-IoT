import { styles } from "@/styles";
import { Text, TouchableOpacity } from "react-native";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export default function FilterChip({ label, selected, onPress }: Props) {
  return (
    <TouchableOpacity
      style={[styles.journal.chip, selected && styles.journal.chipActive]}
      onPress={onPress}
    >
      <Text style={selected ? styles.journal.chipActiveText : styles.journal.chipText}>{label}</Text>
    </TouchableOpacity>
  );
}
