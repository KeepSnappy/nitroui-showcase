import { useInfiniteQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { loopApi } from '../../api/endpoints';
import type { Post } from '../../api/types';
import { postKeys } from '../../query/keys';

export type PostKind = 'text' | 'image' | 'gallery' | 'video';

export interface FeedItem {
  id: string;
  kind: PostKind;
}

interface FeedPage {
  items: FeedItem[];
  nextCursor: string | null;
}

const kindOf = (post: Post): PostKind => {
  if (post.video !== null) {
    return 'video';
  }
  if (post.images.length === 0) {
    return 'text';
  }
  return post.images.length === 1 ? 'image' : 'gallery';
};

// Pages keep only ids; prepended posts can repeat ids already loaded further down after a refresh.
const selectFeedItems = (data: InfiniteData<FeedPage, string | undefined>) => {
  const seen = new Set<string>();
  const items: FeedItem[] = [];
  for (const page of data.pages) {
    for (const item of page.items) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        items.push(item);
      }
    }
  }
  return items;
};

export function useFeed() {
  const queryClient = useQueryClient();
  return useInfiniteQuery({
    queryKey: postKeys.feed(),
    queryFn: async ({ pageParam }): Promise<FeedPage> => {
      const page = await loopApi.feed(pageParam);
      // Each post becomes its own cache entry, so a change to one post re-renders one row.
      for (const post of page.items) {
        queryClient.setQueryData(postKeys.detail(post.id), post);
      }
      return {
        items: page.items.map(post => ({ id: post.id, kind: kindOf(post) })),
        nextCursor: page.nextCursor,
      };
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: lastPage => lastPage.nextCursor ?? undefined,
    select: selectFeedItems,
  });
}
