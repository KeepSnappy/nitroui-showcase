import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetTextInput,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '../../../../host/sheet';
import { useState, type Ref } from 'react';
import { StyleSheet, Text, View } from '../../../../host/native';
import { Button } from '../../ui/Button';
import { colors, font, radius, spacing } from '../../ui/theme';
import { useAddComment } from './useComments';

interface Props {
  postId: string;
  ref: Ref<BottomSheetModal>;
  onClose: () => void;
}

const renderBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} pressBehavior="close" />
);

// BottomSheetModal mounts its content only while presented, so the composer costs nothing until opened.
export function CommentsSheet({ postId, ref, onClose }: Props) {
  return (
    <BottomSheetModal
      ref={ref}
      enableDynamicSizing
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      backdropComponent={renderBackdrop}
    >
      <Composer postId={postId} onSent={onClose} />
    </BottomSheetModal>
  );
}

function Composer({ postId, onSent }: { postId: string; onSent: () => void }) {
  const [text, setText] = useState('');
  const addComment = useAddComment(postId);
  const trimmed = text.trim();

  const send = () => {
    addComment.mutate(trimmed, {
      onSuccess: () => {
        setText('');
        onSent();
      },
    });
  };

  return (
    <BottomSheetView testID="sheet.comment" style={styles.content}>
      <Text style={styles.title}>Add a comment</Text>
      <BottomSheetTextInput
        testID="sheet.comment.input"
        value={text}
        onChangeText={setText}
        placeholder="Say something nice"
        placeholderTextColor={colors.textMuted}
        multiline
        style={styles.input}
      />
      <View style={styles.actions}>
        <Button
          testID="sheet.comment.send"
          label={addComment.isPending ? 'Posting…' : 'Post'}
          disabled={trimmed === '' || addComment.isPending}
          onPress={send}
        />
      </View>
    </BottomSheetView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xl * 2 },
  title: { fontSize: font.title, fontWeight: '700', color: colors.text },
  input: {
    minHeight: 80,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: font.body,
    color: colors.text,
    textAlignVertical: 'top',
  },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
});

// The reference SDK stamp, normally inserted by Metro.
