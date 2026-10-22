import { api } from './http';
import { readTextStream } from './read-stream';

// Preserve raw SSE framing for /chat/stream and plain text for /chat/llm.
export async function readChatStream({
  path,
  message,
  signal,
  onChunk,
}: {
  path: 'chat/stream' | 'chat/llm';
  message?: string;
  signal: AbortSignal;
  onChunk: (text: string) => void;
}) {
  const response = await api.get(path, {
    signal,
    searchParams: message === undefined ? undefined : { message },
    timeout: false,
    retry: 0,
  });
  return readTextStream(response, onChunk);
}
