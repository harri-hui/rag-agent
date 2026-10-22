import { createFileRoute, notFound } from '@tanstack/react-router';
import { knowledgeQueryOptions } from '../../lib/knowledge';
import DocumentPage from '../../pages/knowledge/detail';

export const Route = createFileRoute('/knowledge/$documentId')({
  loader: async ({ context, params }) => {
    const documents = await context.queryClient.ensureQueryData(
      knowledgeQueryOptions,
    );
    const document = documents.find((doc) => doc.id === params.documentId);
    if (!document) throw notFound();
    return document;
  },
  component: DocumentPage,
});
