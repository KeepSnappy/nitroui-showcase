import { memo } from 'react';
import { StyleSheet, Text, View } from '../../../../host/native';
import type { Comment } from '../../api/types';
import { Avatar } from '../../ui/Avatar';
import { timeAgo } from '../../ui/format';
import { colors, font, spacing } from '../../ui/theme';

interface Props {
  comment: Comment;
}

export const CommentRow = memo(function CommentRow({ comment }: Props) {
  return (
    <View testID={`post.comment.${comment.id}`} style={styles.row}>
      <Avatar avatar={comment.author.avatar} size={32} />
      <View style={styles.body}>
        <Text style={styles.meta}>
          <Text style={styles.name}>{comment.author.name}</Text> · {timeAgo(comment.createdAt)}
        </Text>
        <Text style={styles.text}>{comment.text}</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  body: { flex: 1, gap: 2 },
  meta: { fontSize: font.caption, color: colors.textMuted },
  name: { fontWeight: '600', color: colors.text },
  text: { fontSize: font.body, lineHeight: 20, color: colors.text },
});

// The reference SDK stamp, normally inserted by Metro.
