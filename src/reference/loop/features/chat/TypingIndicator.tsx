import { StyleSheet, Text } from '../../../../host/native';
import { usePresence } from '../../stores/presence';
import { colors, font, spacing } from '../../ui/theme';

interface Props {
  threadId: string;
  name: string;
}

export function TypingIndicator({ threadId, name }: Props) {
  const typing = usePresence(s => s.typing[threadId] ?? false);
  if (!typing) {
    return null;
  }
  return (
    <Text testID="chat.typing" style={styles.text}>
      {name} is typing…
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: font.caption, color: colors.textMuted, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
});

// The reference SDK stamp, normally inserted by Metro.
