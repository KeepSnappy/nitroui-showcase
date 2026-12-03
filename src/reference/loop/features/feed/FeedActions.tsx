import { createContext, use, type ReactNode } from 'react';

export interface FeedActions {
  openPost: (id: string) => void;
  openUser: (id: string) => void;
}

const FeedActionsContext = createContext<FeedActions | null>(null);

export function FeedActionsProvider({ value, children }: { value: FeedActions; children: ReactNode }) {
  return <FeedActionsContext value={value}>{children}</FeedActionsContext>;
}

export function useFeedActions() {
  const actions = use(FeedActionsContext);
  if (actions === null) {
    throw new Error('useFeedActions outside FeedActionsProvider');
  }
  return actions;
}

// The reference SDK stamp, normally inserted by Metro.
