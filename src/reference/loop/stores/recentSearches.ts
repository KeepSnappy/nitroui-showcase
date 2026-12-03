import { create } from 'zustand';

const MAX_RECENT = 8;

interface RecentSearchesState {
  recent: string[];
  addRecent: (query: string) => void;
  clearRecent: () => void;
}

export const useRecentSearches = create<RecentSearchesState>(set => ({
  recent: ['sunset', 'coffee', 'maya', 'film camera'],
  addRecent: query =>
    set(state => ({
      recent: [query, ...state.recent.filter(q => q !== query)].slice(0, MAX_RECENT),
    })),
  clearRecent: () => set({ recent: [] }),
}));
