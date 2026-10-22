import { Link, Outlet } from '@tanstack/react-router';
import { Icon } from './components/icon';

export default function App() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <aside className="sidebar">
        <Link className="brand" to="/knowledge">
          <span className="brand-mark">
            <Icon name="layers" />
          </span>
          <span>
            RAG<span className="brand-light"> Studio</span>
            <small>开发工作台</small>
          </span>
        </Link>
        <div className="workspace">
          <span className="workspace-avatar">R</span>
          <span>
            本地工作空间<small>Demo workspace</small>
          </span>
          <span className="workspace-dot" />
        </div>
        <span className="nav-label">工作台</span>
        <nav aria-label="主导航">
          <Link to="/knowledge" className="nav-item">
            <Icon name="book" />
            <span>知识库</span>
            <span className="nav-number">01</span>
          </Link>
          <Link to="/search" className="nav-item">
            <Icon name="search" />
            <span>检索调试</span>
            <span className="nav-number">02</span>
          </Link>
          <Link to="/requests" className="nav-item">
            <Icon name="terminal" />
            <span>请求示例</span>
            <span className="nav-number">03</span>
          </Link>
        </nav>
        <div className="sidebar-footer">
          <span className="mini-label">RAG AGENT / FRONTEND</span>
          <p>从文档到上下文。</p>
          <span className="muted">构建你的检索增强应用</span>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <span>
            工作空间 <span className="breadcrumb-separator">/</span>{' '}
            <strong>开发演示</strong>
          </span>
          <span className="environment">
            <span className="status-dot" />
            本地环境
          </span>
        </header>
        <main id="main" className="main-content">
          <Outlet />
        </main>
        <footer className="page-footer">
          <span>RAG Studio</span>
          <span>探索 · 检索 · 构建</span>
        </footer>
      </div>
    </div>
  );
}
