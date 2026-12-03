import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from '../../../../host/native';
import { useDrafts } from '../../stores/drafts';
import { Input } from '../../ui/Input';
import { colors, font, spacing } from '../../ui/theme';

interface Props {
  threadId: string;
  onSend: (text: string) => void;
  bottomInset: number;
}

// The composer owns its text, so typing re-renders only the composer, never the message list.
export function Composer({ threadId, onSend, bottomInset }: Props) {
  const [text, setText] = useState(() => useDrafts.getState().drafts[threadId] ?? '');
  const saveDraft = useDrafts(s => s.saveDraft);
  const textRef = useRef(text);
  const trimmed = text.trim();

  useEffect(() => {
    textRef.current = text;
  }, [text]);

  useEffect(() => () => saveDraft(threadId, textRef.current), [threadId, saveDraft]);

  const send = () => {
    onSend(trimmed);
    setText('');
  };

  return (
    <View style={[styles.bar, { paddingBottom: bottomInset + spacing.sm }]}>
      <Input
        testID="chat.input"
        value={text}
        onChangeText={setText}
        placeholder="Message"
        multiline
        style={styles.input}
      />
      <Pressable
        testID="chat.send"
        accessibilityRole="button"
        disabled={trimmed === ''}
        onPress={send}
        style={styles.send}
      >
        <Text style={[styles.sendLabel, trimmed === '' && styles.disabled]}>Send</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  input: { flex: 1, maxHeight: 120 },
  send: { paddingHorizontal: spacing.sm, paddingVertical: spacing.sm },
  sendLabel: { fontSize: font.body, fontWeight: '700', color: colors.accent },
  disabled: { color: colors.textMuted },
});

// The reference SDK stamp, normally inserted by Metro.
