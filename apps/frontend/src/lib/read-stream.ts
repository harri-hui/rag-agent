export async function readTextStream(
  response: Response,
  onChunk: (text: string) => void,
) {
  if (!response.body) throw new Error('当前响应不支持流式读取。');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
      onChunk(text);
    }
    text += decoder.decode();
    onChunk(text);
    return text;
  } finally {
    reader.releaseLock();
  }
}
