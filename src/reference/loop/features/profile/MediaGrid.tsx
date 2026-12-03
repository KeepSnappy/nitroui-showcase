import { FlashList } from '../../../../host/list';
import { Image } from '../../../../host/image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from '../../../../host/native';
import { images, videos } from '../../assets/manifest';
import type { Post, ProfileTab } from '../../api/types';
import { CenteredState } from '../../ui/CenteredState';
import { colors, font, spacing } from '../../ui/theme';
import { useUserPosts } from './useProfile';

const COLUMNS = 3;
const GAP = 2;

interface Props {
  userId: string;
  tab: ProfileTab;
  onOpenPost: (id: string) => void;
}

const keyExtractor = (post: Post) => post.id;

export function MediaGrid({ userId, tab, onOpenPost }: Props) {
  const posts = useUserPosts(userId, tab);
  const { width } = useWindowDimensions();
  const size = (width - GAP * (COLUMNS - 1)) / COLUMNS;

  const loadMore = () => {
    if (posts.hasNextPage && !posts.isFetchingNextPage) {
      posts.fetchNextPage();
    }
  };

  if (posts.isPending) {
    return <CenteredState testID={`profile.grid.${tab}.loading`} loading />;
  }
  if (posts.isError) {
    return <CenteredState testID={`profile.grid.${tab}.error`} message="Couldn't load posts." onRetry={posts.refetch} />;
  }
  if (posts.data.length === 0) {
    return <CenteredState testID={`profile.grid.${tab}.empty`} message="Nothing here yet." />;
  }

  return (
    <FlashList
      testID={`profile.grid.${tab}`}
      data={posts.data}
      numColumns={COLUMNS}
      keyExtractor={keyExtractor}
      renderItem={({ item }) => <GridTile post={item} size={size} onOpen={onOpenPost} />}
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
    />
  );
}

interface TileProps {
  post: Post;
  size: number;
  onOpen: (id: string) => void;
}

const coverOf = (post: Post) => {
  if (post.video !== null) {
    return videos[post.video].thumb;
  }
  return post.images.length > 0 ? images[post.images[0]].thumb : null;
};

const GridTile = memo(function GridTile({ post, size, onOpen }: TileProps) {
  const source = coverOf(post);
  return (
    <Pressable
      testID={`profile.grid.${post.id}`}
      onPress={() => onOpen(post.id)}
      style={[styles.tile, { width: size, height: size }]}
    >
      {source === null ? (
        <View style={styles.textTile}>
          <Text style={styles.textTileLabel} numberOfLines={4}>
            {post.text}
          </Text>
        </View>
      ) : (
        <Image source={source} recyclingKey={post.id} style={StyleSheet.absoluteFill} contentFit="cover" />
      )}
      {post.images.length > 1 ? <Text style={styles.marker}>❏</Text> : null}
      {post.video !== null ? <Text style={styles.marker}>▶</Text> : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  tile: { marginBottom: GAP, backgroundColor: colors.surface, overflow: 'hidden' },
  textTile: { flex: 1, padding: spacing.sm, justifyContent: 'center' },
  textTileLabel: { fontSize: font.caption, color: colors.text },
  marker: { position: 'absolute', top: 6, right: 8, color: '#fff', fontSize: 14, fontWeight: '700' },
});

// The reference SDK stamp, normally inserted by Metro.
