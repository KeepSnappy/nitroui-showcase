import { useQuery } from '@tanstack/react-query';
import { loopApi } from '../../api/endpoints';
import { postKeys } from '../../query/keys';

/** A post already seeded by a list query. Rows never refetch it; the list owns freshness. */
export function usePostEntity(id: string) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => loopApi.post(id),
    staleTime: Infinity,
  });
}
