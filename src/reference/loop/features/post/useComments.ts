import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import { loopApi } from '../../api/endpoints';
import type { Comment, Page, Post } from '../../api/types';
import { postKeys } from '../../query/keys';

type CommentPages = InfiniteData<Page<Comment>, string | undefined>;

const selectComments = (data: CommentPages) => data.pages.flatMap(page => page.items);

export function useComments(postId: string) {
  return useInfiniteQuery({
    queryKey: postKeys.comments(postId),
    queryFn: ({ pageParam }) => loopApi.comments(postId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: lastPage => lastPage.nextCursor ?? undefined,
    select: selectComments,
  });
}

export function useAddComment(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => loopApi.addComment(postId, text),
    onSuccess: comment => {
      queryClient.setQueryData<CommentPages>(postKeys.comments(postId), data =>
        data
          ? {
              ...data,
              pages: data.pages.map((page, index) =>
                index === 0 ? { ...page, items: [comment, ...page.items] } : page,
              ),
            }
          : data,
      );
      queryClient.setQueryData<Post>(postKeys.detail(postId), post =>
        post ? { ...post, commentCount: post.commentCount + 1 } : post,
      );
    },
  });
}
