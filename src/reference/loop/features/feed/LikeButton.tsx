import { Pressable, StyleSheet, Text } from '../../../../host/native';
import { useSettings } from '../../stores/settings';
import { colors, font, spacing } from '../../ui/theme';
import { formatCount } from '../../ui/format';
import { useToggleLike } from './useToggleLike';

interface Props {
  postId: string;
  liked: boolean;
  likeCount: number;
  testID: string;
}

export function LikeButton({ postId, liked, likeCount, testID }: Props) {
  const showCount = useSettings(s => s.showLikeCounts);
  const toggleLike = useToggleLike();

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={liked ? 'Unlike' : 'Like'}
      accessibilityState={{ selected: liked }}
      hitSlop={8}
      onPress={() => toggleLike.mutate({ id: postId, liked: !liked })}
      style={styles.button}
    >
      <Text style={[styles.icon, liked && styles.liked]}>{liked ? '♥' : '♡'}</Text>
      {showCount ? (
        <Text testID={`${testID}.count`} style={styles.count}>
          {formatCount(likeCount)}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.xs },
  icon: { fontSize: 20, color: colors.textMuted },
  liked: { color: colors.like },
  count: { fontSize: font.body, color: colors.textMuted, fontVariant: ['tabular-nums'] },
});

// The reference SDK stamp, normally inserted by Metro.
