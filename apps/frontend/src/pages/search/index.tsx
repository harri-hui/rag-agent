import { getRouteApi, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { knowledgeQueryOptions } from '../../lib/knowledge';
import { searchKnowledge } from '../../lib/search';
import { PageHeading } from '../../components/page-heading';
import { Icon } from '../../components/icon';

const routeApi = getRouteApi('/search/');

export default function SearchPage() {
  const { data: documents } = useSuspenseQuery(knowledgeQueryOptions);
  const { q = '', limit = 3 } = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const results = searchKnowledge(documents, q, limit);
  return (
    <div className="page-enter">
      <PageHeading
        number="02"
        title="检索调试"
        description="输入问题，检查知识库中命中的片段及来源。"
      />
      <div className="notice">
        <Icon name="bolt" />
        <p>
          <strong>本地检索演示</strong> ·
          按分词后的关键词匹配，不调用向量服务或大模型。匹配率表示命中查询词的比例。
        </p>
      </div>
      <div className="retrieval-layout">
        <section className="query-panel">
          <span className="eyebrow">QUERY INPUT</span>
          <h2>你想查找什么？</h2>
          <form
            key={q}
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              void navigate({
                search: {
                  q: String(form.get('query') || '').trim() || undefined,
                  limit: Number(form.get('limit')),
                },
              });
            }}
          >
            <label htmlFor="query">检索问题</label>
            <textarea
              id="query"
              name="query"
              defaultValue={q}
              placeholder="例如：如何设置文档分块？"
              maxLength={500}
              rows={6}
              required
            />
            <div className="query-settings">
              <label htmlFor="limit">返回片段数</label>
              <select id="limit" name="limit" defaultValue={limit}>
                <option value="3">Top 3</option>
                <option value="5">Top 5</option>
                <option value="10">Top 10</option>
              </select>
            </div>
            <button className="button primary full-width" type="submit">
              <Icon name="search" />
              执行检索
              <Icon name="arrow" />
            </button>
          </form>
          <div className="suggestions">
            <h3>试试这些问题</h3>
            {[
              '如何设置文档分块？',
              '向量检索与关键词检索有什么区别？',
              '如何评估检索质量？',
            ].map((question) => (
              <button
                key={question}
                onClick={() =>
                  void navigate({ search: { q: question, limit } })
                }
              >
                {question}
                <Icon name="arrow" />
              </button>
            ))}
          </div>
        </section>
        <section className="retrieval-results" aria-live="polite">
          <div className="section-toolbar">
            <div className="section-title">
              <h2>检索结果</h2>
              <span className="count-label">{results.length}</span>
            </div>
            <span className="mini-label">KEYWORD MATCH</span>
          </div>
          {!q.trim() ? (
            <div className="empty-state retrieval-empty">
              <span className="large-icon">
                <Icon name="search" />
              </span>
              <h2>从一个问题开始</h2>
              <p className="muted">
                输入问题或点击示例，查看知识库中的相关内容。
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="empty-state retrieval-empty">
              <Icon name="search" />
              <h2>没有找到相关片段</h2>
              <p className="muted">
                尝试使用「分块」「检索」或「评估」等关键词。
              </p>
            </div>
          ) : (
            results.map((result, index) => (
              <article
                className="result-item"
                key={`${result.doc.id}-${result.index}`}
              >
                <div className="result-meta">
                  <span className="result-rank">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>片段 {result.index + 1}</span>
                  <span className="match-score">
                    {Math.round(result.score * 100)}% 匹配
                  </span>
                </div>
                <h3>{result.section.title}</h3>
                <p>{result.section.content}</p>
                <div className="tags">
                  {result.matched.map((term) => (
                    <span key={term}>{term}</span>
                  ))}
                </div>
                <Link
                  to="/knowledge/$documentId"
                  params={{ documentId: result.doc.id }}
                  hash={`section-${result.index}`}
                  className="result-source"
                >
                  <Icon name="file" />
                  {result.doc.title}
                  <Icon name="arrow" />
                </Link>
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
