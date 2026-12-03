import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { ME } from '../../api/db';
import { loopApi } from '../../api/endpoints';
import type { Page, Post, ProfileTab, User } from '../../api/types';
import { postKeys, userKeys } from '../../query/keys';

export function useUser(id: string) {
  return useQuery({
    queryKey: id === ME ? userKeys.me() : userKeys.detail(id),
    queryFn: () => (id === ME ? loopApi.me() : loopApi.user(id)),
  });
}

const selectPosts = (data: InfiniteData<Page<Post>, string | undefined>) =>
  data.pages.flatMap(page => page.items);

export function useUserPosts(id: string, tab: ProfileTab) {
  const queryClient = useQueryClient();
  return useInfiniteQuery({
    queryKey: userKeys.posts(id, tab),
    queryFn: async ({ pageParam }) => {
      const page = await loopApi.userPosts(id, tab, pageParam);
      for (const post of page.items) {
        queryClient.setQueryData(postKeys.detail(post.id), post);
      }
      return page;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: lastPage => lastPage.nextCursor ?? undefined,
    select: selectPosts,
  });
}

export function useFollow(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (following: boolean) => loopApi.follow(id, following),
    onMutate: async following => {
      await queryClient.cancelQueries({ queryKey: userKeys.detail(id) });
      const previous = queryClient.getQueryData<User>(userKeys.detail(id));
      queryClient.setQueryData<User>(userKeys.detail(id), user =>
        user ? { ...user, isFollowing: following, followers: user.followers + (following ? 1 : -1) } : user,
      );
      return { previous };
    },
    onError: (_error, _following, context) => {
      if (context?.previous) {
        queryClient.setQueryData(userKeys.detail(id), context.previous);
      }
    },
    onSuccess: result => {
      queryClient.setQueryData<User>(userKeys.detail(id), user =>
        user ? { ...user, isFollowing: result.isFollowing, followers: result.followers } : user,
      );
    },
  });
}
