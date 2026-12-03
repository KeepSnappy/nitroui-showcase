import { images, videos, avatars } from '../assets/manifest';
import { mulberry32 } from '../../rng';
import { SEED_NOW as NOW } from './clock';
import type { Comment, Message, Post, Thread, User, UserSummary } from './types';

const USER_COUNT = 500;
const POST_COUNT = 2000;
const THREAD_COUNT = 30;
// Newest posts are held back and revealed a few per refresh, so pull-to-refresh prepends real items.
const UNREVEALED_POSTS = 60;
const REVEALED_PER_REFRESH = 3;
const MAX_COMMENTS = 300;

export const ME = 'u0';

const FIRST = ['Ada', 'Bruno', 'Chloe', 'Dario', 'Elif', 'Felix', 'Greta', 'Hugo', 'Iris', 'Jonas', 'Kaia', 'Leo', 'Maya', 'Nico', 'Olga', 'Pablo', 'Quinn', 'Rosa', 'Sami', 'Tess', 'Umar', 'Vera', 'Wren', 'Xavi', 'Yara', 'Zane'];
const LAST = ['Novak', 'Silva', 'Berg', 'Moreau', 'Kowal', 'Rossi', 'Tanaka', 'Okafor', 'Lind', 'Haas', 'Costa', 'Ivers', 'Park', 'Quist', 'Duarte', 'Fischer'];
const WORDS = 'morning light coffee city walk river weekend trail sunset friends music studio build ship today finally new old favorite little quiet loud cold warm mountain lake road train window street market bread garden rain summer winter photo film camera roll edit color sky cloud ocean wave sand forest moss stone bridge tower night late early first last small big long short open close happy tired ready almost always never maybe really very pretty good great nice lovely strange simple slow fast'.split(' ');
const TAGS = ['#photography', '#weekend', '#travel', '#citylife', '#nofilter', '#film', '#outdoors', '#coffee'];

const hash = (text: string) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
};

const pick = <T,>(rand: () => number, list: readonly T[]) => list[Math.floor(rand() * list.length)];

const sentence = (rand: () => number, min: number, max: number) => {
  const length = min + Math.floor(rand() * (max - min + 1));
  const words = Array.from({ length }, () => pick(rand, WORDS));
  const text = words.join(' ');
  return text.charAt(0).toUpperCase() + text.slice(1) + pick(rand, ['.', '.', '!', '?']);
};

const paragraph = (rand: () => number, sentences: number) =>
  Array.from({ length: sentences }, () => sentence(rand, 4, 16)).join(' ');

// Heavy-tailed counts: most items get a few, some get a lot.
const zipf = (rand: () => number, max: number) => Math.floor(max * rand() ** 4);

interface PostRow {
  id: string;
  authorId: string;
  text: string;
  createdAt: number;
  images: number[];
  video: number | null;
  likeCount: number;
  commentCount: number;
  liked: boolean;
}

interface ThreadRow {
  id: string;
  peerId: string;
  messageCount: number;
  unread: number;
}

export interface Db {
  seed: number;
  users: User[];
  usersById: Map<string, User>;
  posts: PostRow[];
  postsById: Map<string, PostRow>;
  firstVisiblePost: number;
  feedLoads: number;
  likedByMe: Set<string>;
  threads: ThreadRow[];
  comments: Map<string, Comment[]>;
  messages: Map<string, Message[]>;
}

let db: Db | null = null;

export const getDb = () => {
  if (db === null) {
    throw new Error('Loop db used before generateDb()');
  }
  return db;
};

export const generateDb = (seed: number) => {
  if (db?.seed === seed) {
    return db;
  }
  const rand = mulberry32(hash(`loop:${seed}`));
  const users: User[] = Array.from({ length: USER_COUNT }, (_, i) => {
    const first = pick(rand, FIRST);
    const last = pick(rand, LAST);
    return {
      id: `u${i}`,
      name: `${first} ${last}`,
      handle: `${first}.${last}${i}`.toLowerCase(),
      avatar: i % avatars.length,
      bio: sentence(rand, 5, 14),
      followers: zipf(rand, 50_000),
      following: Math.floor(rand() * 900),
      postCount: 0,
      isFollowing: i !== 0 && rand() < 0.3,
    };
  });
  const posts: PostRow[] = Array.from({ length: POST_COUNT }, (_, i) => {
    const author = users[1 + Math.floor(rand() * (USER_COUNT - 1))];
    author.postCount += 1;
    const isVideo = rand() < 0.2;
    const imageRoll = rand();
    const imageCount = isVideo ? 0 : imageRoll < 0.25 ? 0 : imageRoll < 0.7 ? 1 : imageRoll < 0.85 ? 2 : imageRoll < 0.95 ? 3 : 4;
    const text = paragraph(rand, 1 + Math.floor(rand() * 3));
    return {
      id: `p${i}`,
      authorId: author.id,
      text: rand() < 0.3 ? `${text} ${pick(rand, TAGS)}` : text,
      createdAt: NOW - i * 17 * 60_000 - Math.floor(rand() * 600_000),
      images: Array.from({ length: imageCount }, () => Math.floor(rand() * images.length)),
      video: isVideo ? Math.floor(rand() * videos.length) : null,
      likeCount: zipf(rand, 20_000),
      commentCount: zipf(rand, MAX_COMMENTS),
      liked: false,
    };
  });
  const likedByMe = new Set<string>();
  for (const post of posts) {
    if (rand() < 0.05) {
      post.liked = true;
      post.likeCount += 1;
      likedByMe.add(post.id);
    }
  }
  const threads: ThreadRow[] = Array.from({ length: THREAD_COUNT }, (_, i) => ({
    id: `t${i}`,
    peerId: `u${i + 1}`,
    messageCount: Math.round(50 * 40 ** rand()),
    unread: rand() < 0.3 ? 1 + Math.floor(rand() * 5) : 0,
  }));
  db = {
    seed,
    users,
    usersById: new Map(users.map(user => [user.id, user])),
    posts,
    postsById: new Map(posts.map(post => [post.id, post])),
    firstVisiblePost: UNREVEALED_POSTS,
    feedLoads: 0,
    likedByMe,
    threads,
    comments: new Map(),
    messages: new Map(),
  };
  return db;
};

export const revealNewPosts = () => {
  const d = getDb();
  d.firstVisiblePost = Math.max(0, d.firstVisiblePost - REVEALED_PER_REFRESH);
};

export const summary = (user: User): UserSummary => ({
  id: user.id,
  name: user.name,
  handle: user.handle,
  avatar: user.avatar,
});

export const toPost = (row: PostRow): Post => ({
  id: row.id,
  author: summary(getDb().usersById.get(row.authorId)!),
  text: row.text,
  createdAt: row.createdAt,
  images: row.images,
  video: row.video,
  likeCount: row.likeCount,
  commentCount: row.commentCount,
  liked: row.liked,
});

// Comments and messages are generated per post/thread on first read, from their own seed, so the
// content does not depend on which screens were opened before.
export const commentsFor = (postId: string) => {
  const d = getDb();
  let list = d.comments.get(postId);
  if (list === undefined) {
    const post = d.postsById.get(postId)!;
    const rand = mulberry32(hash(`comments:${d.seed}:${postId}`));
    list = Array.from({ length: post.commentCount }, (_, i) => ({
      id: `${postId}-c${i}`,
      postId,
      author: summary(d.users[Math.floor(rand() * d.users.length)]),
      text: paragraph(rand, 1 + Math.floor(rand() * 2)),
      createdAt: post.createdAt + (post.commentCount - i) * 90_000,
    }));
    d.comments.set(postId, list);
  }
  return list;
};

export const messagesFor = (threadId: string) => {
  const d = getDb();
  let list = d.messages.get(threadId);
  if (list === undefined) {
    const thread = d.threads.find(t => t.id === threadId)!;
    const rand = mulberry32(hash(`messages:${d.seed}:${threadId}`));
    const start = NOW - thread.messageCount * 4 * 60_000;
    list = Array.from({ length: thread.messageCount }, (_, i) => ({
      id: `${threadId}-m${i}`,
      threadId,
      authorId: rand() < 0.5 ? ME : thread.peerId,
      text: sentence(rand, 1, 18),
      createdAt: start + i * 4 * 60_000,
    }));
    d.messages.set(threadId, list);
  }
  return list;
};

export const toThread = (row: ThreadRow): Thread => {
  const messages = messagesFor(row.id);
  const last = messages[messages.length - 1];
  return {
    id: row.id,
    peer: summary(getDb().usersById.get(row.peerId)!),
    lastMessage: last.text,
    lastMessageAt: last.createdAt,
    unread: row.unread,
  };
};
