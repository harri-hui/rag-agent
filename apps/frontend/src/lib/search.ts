import type { KnowledgeDocument } from './knowledge';

export function searchKnowledge(
  documents: KnowledgeDocument[],
  query: string,
  limit: number,
) {
  const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' });
  const terms = [
    ...new Set(
      Array.from(segmenter.segment(query.toLowerCase()))
        .filter((item) => item.isWordLike)
        .map((item) => item.segment),
    ),
  ];
  if (!terms.length) return [];
  return documents
    .filter((doc) => doc.status === 'ready')
    .flatMap((doc) =>
      doc.sections.map((section, index) => {
        const text = `${section.title} ${section.content}`.toLowerCase();
        const matched = terms.filter((term) => text.includes(term));
        return {
          doc,
          section,
          index,
          matched,
          score: matched.length / terms.length,
        };
      }),
    )
    .filter((result) => result.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.doc.id.localeCompare(b.doc.id) ||
        a.index - b.index,
    )
    .slice(0, limit);
}
