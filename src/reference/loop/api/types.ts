export interface UserSummary {
  id: string;
  name: string;
  handle: string;
  avatar: number;
}

export interface User extends UserSummary {
  bio: string;
  followers: number;
  following: number;
  postCount: number;
  isFollowing: boolean;
}

export interface Post {
  id: string;
  author: UserSummary;
  text: string;
  createdAt: number;
  images: number[];
  video: number | null;
  likeCount: number;
  commentCount: number;
  liked: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  author: UserSummary;
  text: string;
  createdAt: number;
}

export interface Thread {
  id: string;
  peer: UserSummary;
  lastMessage: string;
  lastMessageAt: number;
  unread: number;
}

export interface Message {
  id: string;
  threadId: string;
  authorId: string;
  text: string;
  createdAt: number;
  clientId?: string;
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export interface LikeResult {
  id: string;
  liked: boolean;
  likeCount: number;
}

export interface FollowResult {
  id: string;
  isFollowing: boolean;
  followers: number;
}

export interface SearchResults {
  users: UserSummary[];
  posts: Post[];
}

export type ProfileTab = 'posts' | 'media' | 'likes';
