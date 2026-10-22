import { createFileRoute } from '@tanstack/react-router';
import { knowledgeQueryOptions } from '../../lib/knowledge';
import KnowledgePage from '../../pages/knowledge';

export const Route = createFileRoute('/knowledge/')({
  validateSearch: (
    search: Record<string, unknown>,
  ): { q?: string; status?: 'ready' | 'draft' } => ({
    q: typeof search.q === 'string' ? search.q : undefined,
    status:
      search.status === 'ready' || search.status === 'draft'
        ? search.status
        : undefined,
  }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(knowledgeQueryOptions),
  component: KnowledgePage,
});
