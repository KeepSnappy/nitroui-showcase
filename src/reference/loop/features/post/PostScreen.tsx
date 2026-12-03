import type { BottomSheetModal } from '../../../../host/sheet';
import { FlashList } from '../../../../host/list';
import { Stack, useRouter } from '../../../../host/router';
import { useRef } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from '../../../../host/native';
import { useSafeAreaInsets } from '../../../../host/safe';
import type { Comment } from '../../api/types';
import { CenteredState } from '../../ui/CenteredState';
import { colors, font, radius, spacing } from '../../ui/theme';
import { CommentRow } from './CommentRow';
import { CommentsSheet } from './CommentsSheet';
import { PostHeader } from './PostHeader';
import { useComments } from './useComments';
import { usePost } from './usePost';

const renderComment = ({ item }: { item: Comment }) => <CommentRow comment={item} />;
const keyExtractor = (item: Comment) => item.id;

interface Props {
  id: string;
}

export function PostScreen({ id }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);
  const post = usePost(id);
  const comments = useComments(id);

  const loadMore = () => {
    if (comments.hasNextPage && !comments.isFetchingNextPage) {
      comments.fetchNextPage();
    }
  };

  if (post.isPending) {
    return <CenteredState testID="post.loading" loading />;
  }
  if (post.isError) {
    return <CenteredState testID="post.error" message="This post couldn't be loaded." onRetry={post.refetch} />;
  }

  return (
    <View testID="post.screen" style={styles.screen}>
      <Stack.Screen options={{ title: post.data.author.name }} />
      <FlashList
        testID="post.comments.list"
        data={comments.data?.map(comment => ({ ...comment, text: comment.text.trim() }))}
        renderItem={renderComment}
        keyExtractor={keyExtractor}
        ListHeaderComponent={
          <PostHeader post={post.data} onOpenAuthor={() => router.push(`/user/${post.data.author.id}`)} />
        }
        ListFooterComponent={
          <View style={styles.footer}>
            {comments.isFetching ? <ActivityIndicator testID="post.comments.loading" color={colors.textMuted} /> : null}
          </View>
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
      />
      <View style={[styles.bar, { paddingBottom: insets.bottom + spacing.sm }]}>
        <Pressable testID="post.add-comment" onPress={() => sheetRef.current?.present()} style={styles.fakeInput}>
          <Text style={styles.placeholder}>Add a comment…</Text>
        </Pressable>
      </View>
      <CommentsSheet ref={sheetRef} postId={id} onClose={() => sheetRef.current?.dismiss()} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  footer: { height: 64, alignItems: 'center', justifyContent: 'center' },
  bar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  fakeInput: {
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  placeholder: { fontSize: font.body, color: colors.textMuted },
});

// The reference SDK stamp, normally inserted by Metro.
