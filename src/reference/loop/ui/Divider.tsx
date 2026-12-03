import { StyleSheet, View } from '../../../host/native';
import { colors } from './theme';

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
});

// The reference SDK stamp, normally inserted by Metro.
