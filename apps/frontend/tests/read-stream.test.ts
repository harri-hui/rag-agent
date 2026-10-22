import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readTextStream } from '../src/lib/read-stream.ts';

test('preserves Chinese and emoji across arbitrary UTF-8 chunk boundaries', async () => {
  const expected = 'data:{"text":"知识库 🧩"}\n\n第二段';
  const bytes = new TextEncoder().encode(expected);
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
      controller.close();
    },
  });
  const updates: string[] = [];
  const result = await readTextStream(new Response(body), (value) =>
    updates.push(value),
  );
  assert.equal(result, expected);
  assert.equal(updates.at(-1), expected);
  assert.ok(updates.length > 1);
  assert.ok(updates.every((value) => !value.includes('�')));
  assert.equal(body.locked, false);
});

test('reports missing response bodies', async () => {
  await assert.rejects(
    readTextStream(new Response(null), () => {}),
    /不支持流式读取/,
  );
});

test('propagates an interrupted stream and releases the reader lock', async () => {
  const abort = new DOMException('Stopped', 'AbortError');
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.error(abort);
    },
  });
  await assert.rejects(
    readTextStream(new Response(body), () => {}),
    { name: 'AbortError' },
  );
  assert.equal(body.locked, false);
});
