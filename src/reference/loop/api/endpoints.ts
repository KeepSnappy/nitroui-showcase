import { api } from './client';
import type {
  Comment,
  FollowResult,
  LikeResult,
  Message,
  Page,
  Post,
  ProfileTab,
  SearchResults,
  Thread,
  User,
} from './types';

export const loopApi = {
  feed: (cursor: string | undefined) => api.get<Page<Post>>('/feed', { cursor }),
  post: (id: string) => api.get<Post>(`/posts/${id}`),
  like: (id: string, liked: boolean) => api.post<LikeResult>(`/posts/${id}/like`, { liked }),
  comments: (postId: string, cursor: string | undefined) =>
    api.get<Page<Comment>>(`/posts/${postId}/comments`, { cursor }),
  addComment: (postId: string, text: string) =>
    api.post<Comment>(`/posts/${postId}/comments`, { text }),
  me: () => api.get<User>('/me'),
  user: (id: string) => api.get<User>(`/users/${id}`),
  follow: (id: string, following: boolean) =>
    api.post<FollowResult>(`/users/${id}/follow`, { following }),
  userPosts: (id: string, tab: ProfileTab, cursor: string | undefined) =>
    api.get<Page<Post>>(`/users/${id}/posts`, { tab, cursor }),
  threads: () => api.get<Page<Thread>>('/threads'),
  messages: (threadId: string, cursor: string | undefined) =>
    api.get<Page<Message>>(`/threads/${threadId}/messages`, { cursor }),
  sendMessage: (threadId: string, text: string, clientId: string) =>
    api.post<Message>(`/threads/${threadId}/messages`, { text, clientId }),
  markRead: (threadId: string) => api.post<{ id: string }>(`/threads/${threadId}/read`),
  search: (q: string) => api.get<SearchResults>('/search', { q }),
};
