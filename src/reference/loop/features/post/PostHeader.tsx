import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from '../../../../host/native';
import type { Post } from '../../api/types';
import { Avatar } from '../../ui/Avatar';
import { formatCount, timeAgo } from '../../ui/format';
import { colors, font, spacing } from '../../ui/theme';
import { LikeButton } from '../feed/LikeButton';
import { PostMedia } from '../feed/PostMedia';
import { InlineVideo } from './InlineVideo';

interface Props {
  post: Post;
  onOpenAuthor: () => void;
}

export function PostHeader({ post, onOpenAuthor }: Props) {
  const { width } = useWindowDimensions();
  const mediaWidth = width - spacing.lg * 2;

  return (
    <View style={styles.container}>
      <Pressable testID="post.author" onPress={onOpenAuthor} style={styles.author}>
        <Avatar avatar={post.author.avatar} size={44} />
        <View>
          <Text style={styles.name}>{post.author.name}</Text>
          <Text style={styles.meta}>
            @{post.author.handle} · {timeAgo(post.createdAt)}
          </Text>
        </View>
      </Pressable>
      <Text testID="post.text" style={styles.text}>
        {post.text}
      </Text>
      {post.video === null ? (
        <PostMedia post={post} width={mediaWidth} tier="medium" />
      ) : (
        <VideoSlot post={post} video={post.video} width={mediaWidth} />
      )}
      <View style={styles.actions}>
        <LikeButton postId={post.id} liked={post.liked} likeCount={post.likeCount} testID="post.like" />
        <Text style={styles.meta}>{formatCount(post.commentCount)} comments</Text>
      </View>
      <Text style={styles.section}>Comments</Text>
    </View>
  );
}

function VideoSlot({ post, video, width }: { post: Post; video: number; width: number }) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return <InlineVideo video={video} width={width} />;
  }
  return (
    <Pressable testID="post.video.play" accessibilityLabel="Play video" onPress={() => setPlaying(true)}>
      <PostMedia post={post} width={width} tier="medium" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.md },
  author: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { fontSize: font.title, fontWeight: '600', color: colors.text },
  meta: { fontSize: font.caption, color: colors.textMuted },
  text: { fontSize: font.title, lineHeight: 24, color: colors.text },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl },
  section: { fontSize: font.body, fontWeight: '700', color: colors.text, paddingTop: spacing.sm },
});

// The reference SDK stamp, normally inserted by Metro.
