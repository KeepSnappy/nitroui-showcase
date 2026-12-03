import {
  ME,
  commentsFor,
  getDb,
  messagesFor,
  revealNewPosts,
  summary,
  toPost,
  toThread,
} from './db';
import { now } from './clock';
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

export type Params = Record<string, string | undefined>;

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

// Cursor = id of the last item returned, so items prepended by a refresh do not shift later pages.
const paginate = <T extends { id: string }>(list: T[], params: Params, defaultLimit: number): Page<T> => {
  const start = params.cursor === undefined ? 0 : list.findIndex(item => item.id === params.cursor) + 1;
  const limit = Number(params.limit ?? defaultLimit);
  const items = list.slice(start, start + limit);
  const end = start + items.length;
  return { items, nextCursor: end < list.length ? items[items.length - 1].id : null };
};

const postPage = (rows: Parameters<typeof toPost>[0][], params: Params, defaultLimit: number) => {
  const page = paginate(rows, params, defaultLimit);
  return { items: page.items.map(toPost), nextCursor: page.nextCursor };
};

const postRow = (id: string) => {
  const row = getDb().postsById.get(id);
  if (row === undefined) {
    throw new HttpError(404, `post ${id} not found`);
  }
  return row;
};

const userRow = (id: string) => {
  const user = getDb().usersById.get(id);
  if (user === undefined) {
    throw new HttpError(404, `user ${id} not found`);
  }
  return user;
};

const threadRow = (id: string) => {
  const thread = getDb().threads.find(t => t.id === id);
  if (thread === undefined) {
    throw new HttpError(404, `thread ${id} not found`);
  }
  return thread;
};

type Handler = (match: string[], params: Params, body: unknown) => unknown;

interface Route {
  method: 'GET' | 'POST';
  pattern: RegExp;
  handler: Handler;
}

const routes: Route[] = [
  {
    method: 'GET',
    pattern: /^\/feed$/,
    handler: (_, params): Page<Post> => {
      const d = getDb();
      // Every reload of the first page after the initial one finds a few posts published since.
      if (params.cursor === undefined) {
        if (d.feedLoads > 0) {
          revealNewPosts();
        }
        d.feedLoads += 1;
      }
      return postPage(d.posts.slice(d.firstVisiblePost), params, 10);
    },
  },
  {
    method: 'GET',
    pattern: /^\/posts\/([^/]+)$/,
    handler: ([id]): Post => toPost(postRow(id)),
  },
  {
    method: 'POST',
    pattern: /^\/posts\/([^/]+)\/like$/,
    handler: ([id], _, body): LikeResult => {
      const row = postRow(id);
      const { liked } = body as { liked: boolean };
      if (row.liked !== liked) {
        row.liked = liked;
        row.likeCount += liked ? 1 : -1;
        if (liked) {
          getDb().likedByMe.add(id);
        } else {
          getDb().likedByMe.delete(id);
        }
      }
      return { id, liked: row.liked, likeCount: row.likeCount };
    },
  },
  {
    method: 'GET',
    pattern: /^\/posts\/([^/]+)\/comments$/,
    handler: ([id], params): Page<Comment> => {
      postRow(id);
      return paginate(commentsFor(id), params, 20);
    },
  },
  {
    method: 'POST',
    pattern: /^\/posts\/([^/]+)\/comments$/,
    handler: ([id], _, body): Comment => {
      const row = postRow(id);
      const comments = commentsFor(id);
      const comment: Comment = {
        id: `${id}-c${comments.length}`,
        postId: id,
        author: summary(userRow(ME)),
        text: (body as { text: string }).text,
        createdAt: now(),
      };
      comments.unshift(comment);
      row.commentCount += 1;
      return comment;
    },
  },
  {
    method: 'GET',
    pattern: /^\/me$/,
    handler: (): User => userRow(ME),
  },
  {
    method: 'GET',
    pattern: /^\/users\/([^/]+)$/,
    handler: ([id]): User => userRow(id),
  },
  {
    method: 'POST',
    pattern: /^\/users\/([^/]+)\/follow$/,
    handler: ([id], _, body): FollowResult => {
      const user = userRow(id);
      const { following } = body as { following: boolean };
      if (user.isFollowing !== following) {
        user.isFollowing = following;
        user.followers += following ? 1 : -1;
      }
      return { id, isFollowing: user.isFollowing, followers: user.followers };
    },
  },
  {
    method: 'GET',
    pattern: /^\/users\/([^/]+)\/posts$/,
    handler: ([id], params): Page<Post> => {
      userRow(id);
      const d = getDb();
      const tab = (params.tab ?? 'posts') as ProfileTab;
      const rows =
        tab === 'likes'
          ? d.posts.filter(post => id === ME && d.likedByMe.has(post.id))
          : d.posts.filter(
              post =>
                post.authorId === id &&
                (tab === 'posts' || post.images.length > 0 || post.video !== null),
            );
      return postPage(rows, params, 30);
    },
  },
  {
    method: 'GET',
    pattern: /^\/threads$/,
    handler: (): Page<Thread> => {
      const threads = getDb().threads.map(toThread);
      threads.sort((a, b) => b.lastMessageAt - a.lastMessageAt);
      return { items: threads, nextCursor: null };
    },
  },
  {
    method: 'GET',
    pattern: /^\/threads\/([^/]+)\/messages$/,
    handler: ([id], params): Page<Message> => {
      threadRow(id);
      // Newest first: the client renders the latest page and loads history upwards.
      return paginate([...messagesFor(id)].reverse(), params, 30);
    },
  },
  {
    method: 'POST',
    pattern: /^\/threads\/([^/]+)\/messages$/,
    handler: ([id], _, body): Message => {
      threadRow(id);
      const { text, clientId } = body as { text: string; clientId: string };
      const messages = messagesFor(id);
      const message: Message = {
        id: `${id}-m${messages.length}`,
        threadId: id,
        authorId: ME,
        text,
        createdAt: now(),
        clientId,
      };
      messages.push(message);
      return message;
    },
  },
  {
    method: 'POST',
    pattern: /^\/threads\/([^/]+)\/read$/,
    handler: ([id]) => {
      threadRow(id).unread = 0;
      return { id, unread: 0 };
    },
  },
  {
    method: 'GET',
    pattern: /^\/search$/,
    handler: (_, params): SearchResults => {
      const q = String(params.q ?? '').trim().toLowerCase();
      if (q === '') {
        return { users: [], posts: [] };
      }
      const d = getDb();
      const users = d.users
        .filter(user => user.name.toLowerCase().includes(q) || user.handle.includes(q))
        .slice(0, 10)
        .map(summary);
      const posts = d.posts
        .slice(d.firstVisiblePost)
        .filter(post => post.text.toLowerCase().includes(q))
        .slice(0, 20)
        .map(toPost);
      return { users, posts };
    },
  },
];

/** Runs a request against the in-memory data and returns the response body as JSON text. */
export const handle = (method: 'GET' | 'POST', path: string, params: Params, body: unknown) => {
  for (const route of routes) {
    if (route.method !== method) {
      continue;
    }
    const match = route.pattern.exec(path);
    if (match !== null) {
      return JSON.stringify(route.handler(match.slice(1), params, body));
    }
  }
  throw new HttpError(404, `${method} ${path}: no route`);
};
