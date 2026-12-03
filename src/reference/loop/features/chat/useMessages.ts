import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import { ME } from '../../api/db';
import { loopApi } from '../../api/endpoints';
import type { Message, Page } from '../../api/types';
import { now } from '../../api/clock';
import { chatKeys } from '../../query/keys';

type MessagePages = InfiniteData<Page<Message>, string | undefined>;

// Pages arrive newest first (history loads upwards); the list wants oldest first.
const selectChronological = (data: MessagePages) => data.pages.flatMap(page => page.items).reverse();

export function useMessages(threadId: string) {
  return useInfiniteQuery({
    queryKey: chatKeys.messages(threadId),
    queryFn: ({ pageParam }) => loopApi.messages(threadId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: lastPage => lastPage.nextCursor ?? undefined,
    select: selectChronological,
  });
}

const updateNewestPage = (
  queryClient: QueryClient,
  threadId: string,
  update: (items: Message[]) => Message[],
) => {
  queryClient.setQueryData<MessagePages>(chatKeys.messages(threadId), data =>
    data
      ? {
          ...data,
          pages: data.pages.map((page, index) => (index === 0 ? { ...page, items: update(page.items) } : page)),
        }
      : data,
  );
};

export const receiveMessage = (queryClient: QueryClient, message: Message) =>
  updateNewestPage(queryClient, message.threadId, items =>
    items.some(m => m.id === message.id) ? items : [message, ...items],
  );

let clientSeq = 0;

export function useSendMessage(threadId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ text, clientId }: { text: string; clientId: string }) =>
      loopApi.sendMessage(threadId, text, clientId),
    onMutate: ({ text, clientId }) => {
      const pending: Message = {
        id: `pending-${clientId}`,
        threadId,
        authorId: ME,
        text,
        createdAt: now(),
        clientId,
      };
      updateNewestPage(queryClient, threadId, items => [pending, ...items]);
    },
    onSuccess: message => {
      updateNewestPage(queryClient, threadId, items =>
        items.map(m => (m.clientId === message.clientId ? message : m)),
      );
    },
    onError: (_error, { clientId }) => {
      updateNewestPage(queryClient, threadId, items => items.filter(m => m.clientId !== clientId));
    },
  });
}

export const nextClientId = () => {
  clientSeq += 1;
  return `local-${clientSeq}`;
};
