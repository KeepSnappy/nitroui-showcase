import { memo } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from '../../../../host/native';
import { Avatar } from '../../ui/Avatar';
import { formatCount } from '../../ui/format';
import { colors, font, spacing } from '../../ui/theme';
import { useSettings } from '../../stores/settings';
import { useFeedActions } from './FeedActions';
import { LikeButton } from './LikeButton';
import { PostMedia } from './PostMedia';
import { usePostEntity } from './usePostEntity';

interface Props {
  id: string;
}

// Rows are memoized so a list re-render (new page, refresh) does not re-render rows whose id did not change.
export const PostCard = memo(function PostCard({ id }: Props) {
  const { data: post } = usePostEntity(id);
  const { openPost, openUser } = useFeedActions();
  const compact = useSettings(s => s.compactFeed);
  const { width } = useWindowDimensions();

  if (post === undefined) {
    return null;
  }

  return (
    <Pressable testID={`feed.post.${id}`} onPress={() => openPost(id)} style={styles.card}>
      <Pressable
        testID={`feed.post.${id}.author`}
        onPress={() => openUser(post.author.id)}
        style={styles.header}
      >
        <Avatar avatar={post.author.avatar} size={40} />
        <View style={styles.headerText}>
          <Text style={styles.name} numberOfLines={1}>
            {post.author.name}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            @{post.author.handle} · {new Date(post.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
          </Text>
        </View>
      </Pressable>
      <Text style={styles.text} numberOfLines={compact ? 2 : 6}>
        {post.text}
      </Text>
      <PostMedia post={post} width={width - spacing.lg * 2} tier="thumb" />
      <View style={styles.actions}>
        <LikeButton
          postId={id}
          liked={post.liked}
          likeCount={post.likeCount}
          testID={`feed.post.${id}.like`}
        />
        <Pressable
          testID={`feed.post.${id}.comments`}
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => openPost(id)}
          style={styles.action}
        >
          <Text style={styles.icon}>💬</Text>
          <Text style={styles.count}>{formatCount(post.commentCount)}</Text>
        </Pressable>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headerText: { flex: 1 },
  name: { fontSize: font.body, fontWeight: '600', color: colors.text },
  meta: { fontSize: font.caption, color: colors.textMuted },
  text: { fontSize: font.body, lineHeight: 21, color: colors.text },
  actions: { flexDirection: 'row', gap: spacing.xl, paddingTop: spacing.xs },
  action: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.xs },
  icon: { fontSize: 17 },
  count: { fontSize: font.body, color: colors.textMuted },
});

// The reference SDK stamp, normally inserted by Metro.
