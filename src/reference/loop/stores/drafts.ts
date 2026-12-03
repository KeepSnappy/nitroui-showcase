import { create } from 'zustand';

interface DraftsState {
  drafts: Record<string, string>;
  saveDraft: (threadId: string, text: string) => void;
}

export const useDrafts = create<DraftsState>(set => ({
  drafts: {},
  saveDraft: (threadId, text) =>
    set(state => ({ drafts: { ...state.drafts, [threadId]: text } })),
}));
