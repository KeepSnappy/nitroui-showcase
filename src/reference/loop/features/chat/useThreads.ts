import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { loopApi } from '../../api/endpoints';
import type { Page, Thread } from '../../api/types';
import { chatKeys } from '../../query/keys';

const selectThreads = (page: Page<Thread>) => page.items;

export function useThreads() {
  return useQuery({
    queryKey: chatKeys.threads(),
    queryFn: loopApi.threads,
    select: selectThreads,
  });
}

export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: loopApi.markRead,
    onMutate: threadId => {
      queryClient.setQueryData<Page<Thread>>(chatKeys.threads(), page =>
        page
          ? { ...page, items: page.items.map(t => (t.id === threadId && t.unread > 0 ? { ...t, unread: 0 } : t)) }
          : page,
      );
    },
  });
}
