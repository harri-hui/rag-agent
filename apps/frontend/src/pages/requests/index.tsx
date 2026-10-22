import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api, getErrorMessage } from '../../lib/http';
import { readChatStream } from '../../lib/stream';
import { PageHeading } from '../../components/page-heading';
import { Icon } from '../../components/icon';

export default function RequestsPage() {
  const [endpoint, setEndpoint] = useState<'users/cached-profile' | 'chat'>(
    'users/cached-profile',
  );
  const [streamPath, setStreamPath] = useState<'chat/stream' | 'chat/llm'>(
    'chat/stream',
  );
  const [output, setOutput] = useState('');
  const controller = useRef<AbortController | null>(null);
  const request = useQuery({
    queryKey: ['api-demo', endpoint],
    queryFn: async ({ signal }) => {
      const response = await api.get(endpoint, { signal });
      return endpoint === 'chat'
        ? response.text()
        : JSON.stringify(await response.json<unknown>(), null, 2);
    },
    enabled: false,
  });
  const stream = useMutation({
    mutationFn: ({
      path,
      message,
      abortController,
    }: {
      path: 'chat/stream' | 'chat/llm';
      message?: string;
      abortController: AbortController;
    }) =>
      readChatStream({
        path,
        message,
        signal: abortController.signal,
        onChunk: (text) => {
          if (!abortController.signal.aborted) setOutput(text);
        },
      }),
    onSettled: (_data, _error, variables) => {
      if (controller.current === variables.abortController) {
        controller.current = null;
      }
    },
  });
  useEffect(
    () => () => {
      controller.current?.abort();
    },
    [],
  );
  const stopped =
    stream.error instanceof Error && stream.error.name === 'AbortError';

  return (
    <div className="page-enter">
      <PageHeading
        number="03"
        title="请求示例"
        description="连接本地后端，查看普通响应与流式输出。"
      />
      <div className="notice">
        <Icon name="terminal" />
        <p>
          需要启动 server 及对应依赖服务。默认请求通过 <code>/api</code> 代理到{' '}
          <code>localhost:3000</code>；LLM 需要配置模型服务。
        </p>
      </div>
      <section className="request-section">
        <div className="request-description">
          <span className="eyebrow">01 / REQUEST</span>
          <h2>普通请求</h2>
          <p className="muted">
            手动发起请求，查看用户信息 JSON
            或聊天文本。切换接口可查看各自缓存的结果。
          </p>
          <span className="method-label">
            GET <span>JSON / TEXT</span>
          </span>
        </div>
        <div className="request-workspace">
          <div className="request-toolbar">
            <label className="sr-only" htmlFor="endpoint">
              请求接口
            </label>
            <select
              id="endpoint"
              value={endpoint}
              disabled={request.isFetching}
              onChange={(event) =>
                setEndpoint(
                  event.target.value === 'chat'
                    ? 'chat'
                    : 'users/cached-profile',
                )
              }
            >
              <option value="users/cached-profile">
                /users/cached-profile
              </option>
              <option value="chat">/chat</option>
            </select>
            <button
              className="button primary"
              disabled={request.isFetching}
              onClick={() => void request.refetch()}
            >
              <Icon name="arrow" />
              {request.isFetching ? '请求中…' : '发送请求'}
            </button>
          </div>
          <div className="response-header">
            <span>RESPONSE</span>
            <span>
              {request.isFetching
                ? '请求中'
                : request.isError
                  ? '请求失败'
                  : request.isSuccess
                    ? '请求成功'
                    : '等待请求'}
            </span>
          </div>
          {request.error && (
            <p className="error-message" role="alert">
              {getErrorMessage(request.error)}
            </p>
          )}
          <pre className="response-output" aria-live="polite">
            {request.data ?? '// 点击「发送请求」查看响应'}
          </pre>
        </div>
      </section>
      <section className="request-section">
        <div className="request-description">
          <span className="eyebrow">02 / STREAM</span>
          <h2>流式响应</h2>
          <p className="muted">
            逐块读取响应内容。可随时停止，离开页面时会自动取消请求。
          </p>
          <span className="method-label">
            GET <span>SSE / TEXT STREAM</span>
          </span>
        </div>
        <div className="request-workspace">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (controller.current) return;
              const message = String(
                new FormData(event.currentTarget).get('message') || '',
              ).trim();
              if (streamPath === 'chat/llm' && !message) return;
              setOutput('');
              const abortController = new AbortController();
              controller.current = abortController;
              stream.mutate({
                path: streamPath,
                message: streamPath === 'chat/llm' ? message : undefined,
                abortController,
              });
            }}
          >
            <div className="request-toolbar">
              <label className="sr-only" htmlFor="stream-endpoint">
                流式接口
              </label>
              <select
                id="stream-endpoint"
                value={streamPath}
                disabled={stream.isPending}
                onChange={(event) => {
                  setStreamPath(
                    event.target.value === 'chat/llm'
                      ? 'chat/llm'
                      : 'chat/stream',
                  );
                  setOutput('');
                  stream.reset();
                }}
              >
                <option value="chat/stream">/chat/stream</option>
                <option value="chat/llm">/chat/llm</option>
              </select>
              {stream.isPending ? (
                <button
                  type="button"
                  className="button"
                  onClick={() => controller.current?.abort()}
                >
                  <Icon name="close" />
                  停止请求
                </button>
              ) : (
                <button type="submit" className="button primary">
                  <Icon name="bolt" />
                  开始接收
                </button>
              )}
            </div>
            {streamPath === 'chat/llm' && (
              <div className="message-field">
                <label htmlFor="llm-message">发送给模型的问题</label>
                <textarea
                  id="llm-message"
                  name="message"
                  placeholder="输入你的问题…"
                  rows={3}
                  required
                  maxLength={2000}
                  disabled={stream.isPending}
                />
              </div>
            )}
          </form>
          <div className="response-header">
            <span>STREAM OUTPUT</span>
            <span role="status">
              {stream.isPending
                ? '正在接收…'
                : stopped
                  ? '已停止'
                  : stream.isError
                    ? '请求失败'
                    : stream.isSuccess
                      ? '接收完成'
                      : '等待请求'}
            </span>
          </div>
          {stream.error && !stopped && (
            <p className="error-message" role="alert">
              {getErrorMessage(stream.error)}
            </p>
          )}
          <pre className="response-output stream-output" aria-live="polite">
            {output || '// 流式内容将在这里逐步显示'}
          </pre>
          <p className="response-note">
            /chat/stream 显示原始 SSE 数据；/chat/llm 显示模型返回的文本。
          </p>
        </div>
      </section>
    </div>
  );
}
