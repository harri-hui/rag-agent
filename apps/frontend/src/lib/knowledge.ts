import { queryOptions } from '@tanstack/react-query';
import { demoApi } from './http';

export interface KnowledgeDocument {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'ready' | 'draft';
  updatedAt: string;
  tags: string[];
  sections: { title: string; content: string }[];
}

export const knowledgeQueryOptions = queryOptions({
  queryKey: ['knowledge'],
  queryFn: ({ signal }) =>
    demoApi.get('knowledge.json', { signal }).json<KnowledgeDocument[]>(),
});
