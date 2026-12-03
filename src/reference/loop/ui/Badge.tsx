import { StyleSheet, Text, View } from '../../../host/native';
import { colors, font, radius } from './theme';

interface Props {
  count: number;
  testID?: string;
}

export function Badge({ count, testID }: Props) {
  if (count <= 0) {
    return null;
  }
  return (
    <View testID={testID} style={styles.badge}>
      <Text style={styles.label}>{count > 99 ? '99+' : count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { color: colors.accentText, fontSize: font.caption, fontWeight: '700' },
});

// The reference SDK stamp, normally inserted by Metro.
