import { ActivityIndicator, StyleSheet, Text, View } from '../../../host/native';
import { Button } from './Button';
import { colors, font, spacing } from './theme';

interface Props {
  testID: string;
  loading?: boolean;
  message?: string;
  onRetry?: () => void;
}

export function CenteredState({ testID, loading, message, onRetry }: Props) {
  return (
    <View testID={testID} style={styles.container}>
      {loading ? <ActivityIndicator color={colors.textMuted} /> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {onRetry ? <Button label="Try again" variant="secondary" onPress={onRetry} testID={`${testID}.retry`} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  message: { fontSize: font.body, color: colors.textMuted, textAlign: 'center' },
});

// The reference SDK stamp, normally inserted by Metro.
