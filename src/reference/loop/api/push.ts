import { mulberry32 } from '../../rng';
import { now } from './clock';
import { backendConfig } from './config';
import { getDb, messagesFor } from './db';
import type { Message } from './types';

export type PushEvent =
  | { type: 'typing'; threadId: string; userId: string; typing: boolean }
  | { type: 'message'; message: Message }
  | { type: 'feed:new'; count: number };

type Listener = (event: PushEvent) => void;

const TYPING_MS = 1200;
const AMBIENT_MESSAGE_MS = 9000;
const AMBIENT_FEED_MS = 25_000;

const listeners = new Set<Listener>();
const watchedThreads = new Set<string>();
let ambientTimers: ReturnType<typeof setInterval>[] = [];
let pendingFeedPosts = 0;

const emit = (event: PushEvent) => {
  for (const listener of listeners) {
    listener(event);
  }
};

export const subscribe = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The peer types for a moment, then a message arrives over the "socket". */
export const triggerIncomingMessage = (threadId: string) => {
  const thread = getDb().threads.find(t => t.id === threadId);
  if (thread === undefined) {
    return;
  }
  emit({ type: 'typing', threadId, userId: thread.peerId, typing: true });
  setTimeout(() => {
    const messages = messagesFor(threadId);
    const message: Message = {
      id: `${threadId}-m${messages.length}`,
      threadId,
      authorId: thread.peerId,
      text: 'Just saw this, give me a sec',
      createdAt: now(),
    };
    messages.push(message);
    emit({ type: 'typing', threadId, userId: thread.peerId, typing: false });
    emit({ type: 'message', message });
  }, TYPING_MS);
};

export const watchThread = (threadId: string) => {
  watchedThreads.add(threadId);
  return () => {
    watchedThreads.delete(threadId);
  };
};

export const takePendingFeedPosts = () => {
  const count = pendingFeedPosts;
  pendingFeedPosts = 0;
  return count;
};

// Background traffic only outside frozen mode: open chats receive messages, the feed learns about
// new posts. Frozen runs get push only from an explicit trigger.
export const startAmbientPush = () => {
  if (backendConfig.frozen || ambientTimers.length > 0) {
    return;
  }
  const rand = mulberry32(backendConfig.seed + backendConfig.runIndex + 31);
  ambientTimers = [
    setInterval(() => {
      for (const threadId of watchedThreads) {
        if (rand() < 0.6) {
          triggerIncomingMessage(threadId);
        }
      }
    }, AMBIENT_MESSAGE_MS),
    setInterval(() => {
      pendingFeedPosts += 1;
      emit({ type: 'feed:new', count: pendingFeedPosts });
    }, AMBIENT_FEED_MS),
  ];
};

export const stopAmbientPush = () => {
  for (const timer of ambientTimers) {
    clearInterval(timer);
  }
  ambientTimers = [];
};
