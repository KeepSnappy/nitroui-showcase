import { useMutation, useQueryClient } from '@tanstack/react-query';
import { loopApi } from '../../api/endpoints';
import type { Post } from '../../api/types';
import { postKeys } from '../../query/keys';

interface Variables {
  id: string;
  liked: boolean;
}

export function useToggleLike() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, liked }: Variables) => loopApi.like(id, liked),
    onMutate: async ({ id, liked }) => {
      await queryClient.cancelQueries({ queryKey: postKeys.detail(id) });
      const previous = queryClient.getQueryData<Post>(postKeys.detail(id));
      queryClient.setQueryData<Post>(postKeys.detail(id), post =>
        post && post.liked !== liked
          ? { ...post, liked, likeCount: post.likeCount + (liked ? 1 : -1) }
          : post,
      );
      return { previous };
    },
    onError: (_error, { id }, context) => {
      if (context?.previous) {
        queryClient.setQueryData(postKeys.detail(id), context.previous);
      }
    },
    onSuccess: result => {
      queryClient.setQueryData<Post>(postKeys.detail(result.id), post =>
        post ? { ...post, liked: result.liked, likeCount: result.likeCount } : post,
      );
    },
  });
}
