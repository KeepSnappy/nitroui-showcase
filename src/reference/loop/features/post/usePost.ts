import { useQuery } from '@tanstack/react-query';
import { loopApi } from '../../api/endpoints';
import { postKeys } from '../../query/keys';

export function usePost(id: string) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => loopApi.post(id),
  });
}
