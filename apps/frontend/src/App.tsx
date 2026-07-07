import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import './App.css';

function App() {
  const [count, setCount] = useState(0);
  const [streamInfo, setStreamInfo] = useState<string>();

  const { data: msg = '', isLoading } = useQuery({
    queryKey: ['chatMessage'],
    queryFn: async () => {
      const res = await fetch('/api/chat');
      return res.text();
    },
  });

  const { mutate: fetchStream, isPending } = useMutation({
    mutationFn: async () => {
      setStreamInfo(''); // 发起新请求时重置之前的内容
      const res = await fetch('/api/stream');
      const reader = res.body?.getReader();
      if (!reader) {
        return;
      }
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        setStreamInfo(buffer);
      }
      return buffer;
    },
  });

  return (
    <>
      {isLoading ? 'Loading...' : msg}
      <section id="center">
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>
      <div>
        <button
          className="counter"
          onClick={() => fetchStream()}
          disabled={isPending}
        >
          {isPending ? '流数据传输中...' : '点击我发起stream请求'}
        </button>
        <hr />
        {streamInfo}
      </div>
    </>
  );
}

export default App;
