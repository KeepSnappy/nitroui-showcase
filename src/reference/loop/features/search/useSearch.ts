import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { loopApi } from '../../api/endpoints';
import { searchKeys } from '../../query/keys';

export function useSearch(query: string) {
  const q = query.trim().toLowerCase();
  return useQuery({
    queryKey: searchKeys.results(q),
    queryFn: () => loopApi.search(q),
    enabled: q.length > 0,
    placeholderData: keepPreviousData,
  });
}
