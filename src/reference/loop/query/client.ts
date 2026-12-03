import { QueryClient } from '@tanstack/react-query';

// Pinned so background refetches and retries never add work to a measured step on their own.
export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        staleTime: 30_000,
        gcTime: 10 * 60_000,
      },
      mutations: {
        retry: 0,
      },
    },
  });
