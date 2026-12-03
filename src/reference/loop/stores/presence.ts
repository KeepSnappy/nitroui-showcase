import { create } from 'zustand';

interface PresenceState {
  typing: Record<string, boolean>;
  setTyping: (threadId: string, typing: boolean) => void;
}

export const usePresence = create<PresenceState>(set => ({
  typing: {},
  setTyping: (threadId, typing) =>
    set(state => ({ typing: { ...state.typing, [threadId]: typing } })),
}));
