import type { ProfileTab } from '../api/types';

export const postKeys = {
  all: ['posts'] as const,
  feed: () => [...postKeys.all, 'feed'] as const,
  detail: (id: string) => [...postKeys.all, 'detail', id] as const,
  comments: (id: string) => [...postKeys.all, 'comments', id] as const,
};

export const userKeys = {
  all: ['users'] as const,
  me: () => [...userKeys.all, 'me'] as const,
  detail: (id: string) => [...userKeys.all, 'detail', id] as const,
  posts: (id: string, tab: ProfileTab) => [...userKeys.all, 'posts', id, tab] as const,
};

export const chatKeys = {
  all: ['chat'] as const,
  threads: () => [...chatKeys.all, 'threads'] as const,
  messages: (threadId: string) => [...chatKeys.all, 'messages', threadId] as const,
};

export const searchKeys = {
  results: (q: string) => ['search', q] as const,
};
