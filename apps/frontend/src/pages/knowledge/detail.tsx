import { getRouteApi, Link } from '@tanstack/react-router';
import { Icon } from '../../components/icon';

const routeApi = getRouteApi('/knowledge/$documentId');

export default function DocumentPage() {
  const doc = routeApi.useLoaderData();
  return (
    <article className="page-enter">
      <Link to="/knowledge" className="text-link back-link">
        <Icon name="back" />
        返回知识库
      </Link>
      <div className="document-heading">
        <span className="eyebrow">KNOWLEDGE / {doc.category}</span>
        <h1>{doc.title}</h1>
        <p className="muted">{doc.description}</p>
        <div className="document-meta">
          <span className={`status-badge ${doc.status}`}>
            <span />
            {doc.status === 'ready' ? '已就绪' : '草稿'}
          </span>
          <span>更新于 {doc.updatedAt}</span>
          <span>{doc.sections.length} 个片段</span>
        </div>
      </div>
      <div className="document-layout">
        <div className="document-content">
          {doc.sections.map((section, index) => (
            <section
              key={section.title}
              id={`section-${index}`}
              className="document-section"
            >
              <span className="eyebrow">
                CHUNK {String(index + 1).padStart(2, '0')}
              </span>
              <h2>{section.title}</h2>
              <p>{section.content}</p>
            </section>
          ))}
        </div>
        <aside className="document-inspector">
          <h3>文档信息</h3>
          <dl>
            <dt>数据来源</dt>
            <dd>本地演示文档</dd>
            <dt>文档 ID</dt>
            <dd className="mono">{doc.id}</dd>
            <dt>标签</dt>
            <dd className="tags">
              {doc.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </dd>
          </dl>
          <h3>内容目录</h3>
          <nav aria-label="文档目录">
            {doc.sections.map((section, index) => (
              <a key={section.title} href={`#section-${index}`}>
                {String(index + 1).padStart(2, '0')}
                <span>{section.title}</span>
              </a>
            ))}
          </nav>
          {doc.status === 'ready' ? (
            <Link
              to="/search"
              search={{ q: doc.tags[0] }}
              className="button primary"
            >
              检索相关内容
              <Icon name="arrow" />
            </Link>
          ) : (
            <p className="muted">草稿暂不参与检索。</p>
          )}
        </aside>
      </div>
    </article>
  );
}
