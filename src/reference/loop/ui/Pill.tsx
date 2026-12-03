import { Pressable, StyleSheet, Text } from '../../../host/native';
import { colors, font, radius, spacing } from './theme';

interface Props {
  label: string;
  onPress: () => void;
  testID?: string;
}

export function Pill({ label, onPress, testID }: Props) {
  return (
    <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={styles.pill}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  label: { color: colors.accentText, fontSize: font.body, fontWeight: '600' },
});

// The reference SDK stamp, normally inserted by Metro.
