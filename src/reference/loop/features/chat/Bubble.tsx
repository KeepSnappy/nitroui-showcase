import { memo } from 'react';
import { StyleSheet, Text, View } from '../../../../host/native';
import type { Message } from '../../api/types';
import { colors, font, radius, spacing } from '../../ui/theme';

interface Props {
  message: Message;
  mine: boolean;
}

// Memoized: appending a message must render one new bubble, not the whole visible history.
export const Bubble = memo(function Bubble({ message, mine }: Props) {
  const pending = message.id.startsWith('pending-');
  return (
    <View style={[styles.row, mine && styles.rowMine]}>
      <View
        testID={`chat.message.${message.clientId ?? message.id}`}
        style={[styles.bubble, mine ? styles.mine : styles.theirs, pending && styles.pending]}
      >
        <Text style={[styles.text, mine && styles.textMine]}>{message.text}</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingHorizontal: spacing.md, paddingVertical: 2 },
  rowMine: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '78%', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.lg },
  mine: { backgroundColor: colors.bubbleMine, borderBottomRightRadius: radius.sm },
  theirs: { backgroundColor: colors.bubbleTheirs, borderBottomLeftRadius: radius.sm },
  pending: { opacity: 0.6 },
  text: { fontSize: font.body, lineHeight: 20, color: colors.text },
  textMine: { color: colors.accentText },
});

// The reference SDK stamp, normally inserted by Metro.
