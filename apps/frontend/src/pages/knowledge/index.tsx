import { getRouteApi, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { knowledgeQueryOptions } from '../../lib/knowledge';
import { Icon } from '../../components/icon';
import { PageHeading } from '../../components/page-heading';
import { getErrorMessage } from '../../lib/http';

const routeApi = getRouteApi('/knowledge/');

export default function KnowledgePage() {
  const {
    data: documents,
    refetch,
    isFetching,
    error,
  } = useSuspenseQuery(knowledgeQueryOptions);
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const q = search.q || '';
  const filtered = documents.filter(
    (doc) =>
      (!search.status || doc.status === search.status) &&
      `${doc.title} ${doc.description} ${doc.tags.join(' ')}`
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const ready = documents.filter((doc) => doc.status === 'ready');
  return (
    <div className="page-enter">
      <PageHeading
        number="01"
        title="知识库1"
        description="浏览文档、检查内容，为每一次检索准备好上下文。"
        action={
          <Link to="/search" className="button primary">
            <Icon name="search" />
            开始检索
            <Icon name="arrow" />
          </Link>
        }
      />
      <div className="dataset-summary">
        <div>
          <span className="summary-label">文档总数</span>
          <strong>
            {String(documents.length).padStart(2, '0')}
            <small>篇文档</small>
          </strong>
        </div>
        <div>
          <span className="summary-label">可检索文档</span>
          <strong>
            {String(ready.length).padStart(2, '0')}
            <small>已就绪</small>
          </strong>
        </div>
        <div>
          <span className="summary-label">内容片段</span>
          <strong>
            {ready.reduce((total, doc) => total + doc.sections.length, 0)}
            <small>可用片段</small>
          </strong>
        </div>
        <div className="summary-note">
          <span className="status-dot" />
          <span>
            本地示例数据<small>无需启动后端即可浏览与检索</small>
          </span>
        </div>
      </div>
      <div className="section-toolbar">
        <div className="section-title">
          <h2>全部文档</h2>
          <span className="count-label">{filtered.length}</span>
        </div>
        <button
          className="button subtle"
          disabled={isFetching}
          onClick={() => void refetch()}
        >
          <Icon name="refresh" />
          {isFetching ? '刷新中…' : '刷新数据'}
        </button>
      </div>
      <div className="filter-bar">
        <label className="search-input">
          <Icon name="search" />
          <input
            aria-label="搜索文档"
            placeholder="搜索文档名称、描述或标签…"
            value={q}
            onChange={(event) =>
              void navigate({
                search: (previous) => ({
                  ...previous,
                  q: event.target.value || undefined,
                }),
                replace: true,
              })
            }
          />
          {q && (
            <button
              className="icon-button"
              aria-label="清除搜索"
              onClick={() =>
                void navigate({
                  search: (previous) => ({ ...previous, q: undefined }),
                  replace: true,
                })
              }
            >
              <Icon name="close" />
            </button>
          )}
        </label>
        <label className="select-label">
          状态
          <select
            value={search.status || 'all'}
            onChange={(event) => {
              const status = event.target.value;
              void navigate({
                search: (previous) => ({
                  ...previous,
                  status:
                    status === 'ready' || status === 'draft'
                      ? status
                      : undefined,
                }),
              });
            }}
          >
            <option value="all">全部状态</option>
            <option value="ready">已就绪</option>
            <option value="draft">草稿</option>
          </select>
        </label>
      </div>
      {error && (
        <p className="error-message" role="alert">
          刷新失败：{getErrorMessage(error)}
        </p>
      )}
      <div className="table-scroll">
        <table className="document-table">
          <thead>
            <tr>
              <th scope="col">文档名称</th>
              <th scope="col">分类</th>
              <th scope="col">状态</th>
              <th scope="col">片段</th>
              <th scope="col">更新日期</th>
              <th scope="col">
                <span className="sr-only">操作</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((doc) => (
              <tr key={doc.id}>
                <td>
                  <Link
                    to="/knowledge/$documentId"
                    params={{ documentId: doc.id }}
                    className="document-link"
                  >
                    <span className="file-icon">
                      <Icon name="file" />
                    </span>
                    <span>
                      <strong>{doc.title}</strong>
                      <small>{doc.description}</small>
                    </span>
                  </Link>
                </td>
                <td>
                  <span className="muted">{doc.category}</span>
                </td>
                <td>
                  <span className={`status-badge ${doc.status}`}>
                    <span />
                    {doc.status === 'ready' ? '已就绪' : '草稿'}
                  </span>
                </td>
                <td className="mono">
                  {doc.sections.length.toString().padStart(2, '0')}
                </td>
                <td className="date-cell">{doc.updatedAt}</td>
                <td>
                  <Link
                    to="/knowledge/$documentId"
                    params={{ documentId: doc.id }}
                    className="row-action"
                    aria-label={`查看${doc.title}`}
                  >
                    <Icon name="arrow" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length === 0 && (
        <div className="empty-state">
          <Icon name="search" />
          <h2>没有匹配的文档</h2>
          <p className="muted">试试其他关键词，或清除筛选条件。</p>
          <button
            className="button"
            onClick={() => void navigate({ search: {} })}
          >
            清除筛选
          </button>
        </div>
      )}
      <div className="list-footer">
        <span>
          显示 {filtered.length} / {documents.length} 篇文档
        </span>
        <span>示例内容 · 仅供开发演示</span>
      </div>
      <div className="inline-guide">
        <span className="guide-number">NEXT / 02</span>
        <div>
          <h3>看看文档如何被检索</h3>
          <p className="muted">输入问题，检查命中的内容片段与来源。</p>
        </div>
        <Link to="/search" className="text-link">
          前往检索调试
          <Icon name="arrow" />
        </Link>
      </div>
    </div>
  );
}
