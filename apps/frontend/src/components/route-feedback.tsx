import {
  Link,
  useRouter,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { getErrorMessage } from '../lib/http';

export function RoutePending() {
  return (
    <div className="empty-state" role="status">
      <span className="loader" />
      <h2>正在载入页面</h2>
      <p className="muted">请稍候…</p>
    </div>
  );
}

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="empty-state" role="alert">
      <span className="eyebrow">LOAD ERROR</span>
      <h1>页面加载失败</h1>
      <p className="muted">{getErrorMessage(error)}</p>
      <button
        className="button primary"
        onClick={async () => {
          await router.invalidate();
          reset();
        }}
      >
        重试
      </button>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="empty-state">
      <span className="eyebrow">404 / NOT FOUND</span>
      <h1>未找到页面或文档</h1>
      <p className="muted">链接可能已失效，返回知识库继续浏览。</p>
      <Link className="button primary" to="/knowledge">
        返回知识库
      </Link>
    </div>
  );
}
