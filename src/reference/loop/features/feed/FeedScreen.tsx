import { FlashList, type FlashListRef } from '../../../../host/list';
import { useRouter } from '../../../../host/router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from '../../../../host/native';
import { subscribe, takePendingFeedPosts } from '../../api/push';
import { CenteredState } from '../../ui/CenteredState';
import { Pill } from '../../ui/Pill';
import { colors, spacing } from '../../ui/theme';
import { FeedActionsProvider } from './FeedActions';
import { PostCard } from './PostCard';
import { useFeed, type FeedItem } from './useFeed';

const renderItem = ({ item }: { item: FeedItem }) => <PostCard id={item.id} />;
const keyExtractor = (item: FeedItem) => item.id;
const getItemType = (item: FeedItem) => item.kind;

export function FeedScreen() {
  const router = useRouter();
  const listRef = useRef<FlashListRef<FeedItem>>(null);
  const feed = useFeed();
  const [refreshing, setRefreshing] = useState(false);
  const [hasNewPosts, setHasNewPosts] = useState(false);

  useEffect(
    () =>
      subscribe(event => {
        if (event.type === 'feed:new') {
          setHasNewPosts(true);
        }
      }),
    [],
  );

  const refresh = async () => {
    setRefreshing(true);
    setHasNewPosts(false);
    takePendingFeedPosts();
    await feed.refetch();
    setRefreshing(false);
  };

  const showNewPosts = () => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
    refresh();
  };

  const loadMore = () => {
    if (feed.hasNextPage && !feed.isFetchingNextPage) {
      feed.fetchNextPage();
    }
  };

  const actions = {
    openPost: (id: string) => router.push(`/post/${id}`),
    openUser: (id: string) => router.push(`/user/${id}`),
  };

  if (feed.isPending) {
    return <CenteredState testID="feed.loading" loading />;
  }
  if (feed.isError) {
    return <CenteredState testID="feed.error" message="Couldn't load your feed." onRetry={feed.refetch} />;
  }

  return (
    <FeedActionsProvider value={actions}>
      <View testID="feed.screen" style={styles.screen}>
        <FlashList
          ref={listRef}
          testID="feed.list"
          data={feed.data}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          getItemType={getItemType}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          refreshing={refreshing}
          onRefresh={refresh}
          ListFooterComponent={
            <View testID="feed.footer" style={styles.footer}>
              {feed.isFetchingNextPage ? (
                <ActivityIndicator testID="feed.loading-more" color={colors.textMuted} />
              ) : null}
            </View>
          }
        />
        {hasNewPosts ? (
          <View style={styles.pill} pointerEvents="box-none">
            <Pill label="New posts" onPress={showNewPosts} testID="feed.new-posts" />
          </View>
        ) : null}
      </View>
    </FeedActionsProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  footer: { height: 64, alignItems: 'center', justifyContent: 'center' },
  pill: { position: 'absolute', top: spacing.md, left: 0, right: 0, alignItems: 'center' },
});

// The reference SDK stamp, normally inserted by Metro.
