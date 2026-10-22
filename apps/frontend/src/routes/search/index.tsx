import { createFileRoute } from '@tanstack/react-router';
import { knowledgeQueryOptions } from '../../lib/knowledge';
import SearchPage from '../../pages/search';

export const Route = createFileRoute('/search/')({
  validateSearch: (
    search: Record<string, unknown>,
  ): { q?: string; limit?: number } => {
    const limit = Number(search.limit);
    return {
      q: typeof search.q === 'string' ? search.q.slice(0, 500) : undefined,
      limit: [3, 5, 10].includes(limit) ? limit : 3,
    };
  },
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(knowledgeQueryOptions),
  component: SearchPage,
});
