import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { searchKnowledge } from '../src/lib/search.ts';
import type { KnowledgeDocument } from '../src/lib/knowledge.ts';

const documents: KnowledgeDocument[] = JSON.parse(
  await readFile(
    new URL('../public/demo/knowledge.json', import.meta.url),
    'utf8',
  ),
);

test('ranks a relevant Chinese section first and respects Top K', () => {
  const results = searchKnowledge(documents, '如何评估检索质量？', 3);
  assert.equal(results.length, 3);
  assert.equal(results[0]?.doc.id, 'retrieval-evaluation');
  assert.equal(results[0]?.index, 0);
  assert.ok(
    results.every(
      (result, index) =>
        index === 0 || result.score <= results[index - 1]!.score,
    ),
  );
});

test('excludes drafts even when their content matches the query', () => {
  const results = searchKnowledge(documents, '权限', 10);
  assert.equal(results.length, 0);
});

test('returns no matches for blank, punctuation-only or unknown queries', () => {
  for (const query of ['', '   ', '？！', 'zzzzzzzz']) {
    assert.deepEqual(searchKnowledge(documents, query, 10), []);
  }
});

test('duplicate terms do not inflate scores and matching ignores Latin case', () => {
  assert.deepEqual(
    searchKnowledge(documents, 'rag RAG rag', 5),
    searchKnowledge(documents, 'RAG', 5),
  );
});
