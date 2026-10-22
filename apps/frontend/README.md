# RAG Studio frontend

React 19 + TypeScript + Vite 的 RAG 开发演示工作台，使用 TanStack Router 文件路由、TanStack Query 和 ky 2。

## 启动与检查

在仓库根目录执行（Node.js 24，版本见根目录 `.mise.toml`）：

```sh
pnpm install
pnpm --filter frontend dev
pnpm --filter frontend test
pnpm --filter frontend lint
pnpm --filter frontend build
```

默认访问 `http://localhost:5173`，首页会跳转到 `/knowledge`。构建前自动运行路由生成，干净检出后也可直接构建。`pnpm --filter frontend typecheck` 可单独生成路由并检查类型。

## 演示页面

| 路径                     | 功能                                                   | 数据来源                     |
| ------------------------ | ------------------------------------------------------ | ---------------------------- |
| `/knowledge`             | 文档列表、名称/标签搜索、状态筛选、刷新                | `public/demo/knowledge.json` |
| `/knowledge/$documentId` | 动态文档详情、分块内容、目录锚点                       | 同一份示例数据               |
| `/search`                | 中文关键词匹配、Top K、匹配词、来源跳转                | 本地就绪文档，排除草稿       |
| `/requests`              | 手动请求 JSON/文本、SSE 原始数据、LLM 文本流、停止请求 | 现有 NestJS 后端             |

知识库的 `q`、`status` 和检索页的 `q`、`limit` 保存在 URL 中，可以刷新或复制链接。检索页是关键词匹配演示，不会调用向量数据库或生成答案；匹配率是命中的不同查询词占全部查询词的比例。

## 请求与后端

`src/lib/http.ts` 导出两个 ky 实例：

- `api`：默认 `baseUrl: '/api/'`，普通请求超时 15 秒，不自动重试。
- `demoApi`：读取 `/demo/` 静态示例数据，不依赖后端。

TanStack Query 负责缓存、请求状态和取消信号，页面不直接调用 `fetch`。知识库 loader 与页面共享 query options；默认缓存新鲜期为 60 秒。

Vite 开发服务器把 `/api/*` 转发到 `http://localhost:3000/*` 并移除 `/api` 前缀。请求示例沿用现有后端接口：

| 接口                        | 响应                                             |
| --------------------------- | ------------------------------------------------ |
| `GET /users/cached-profile` | 用户信息 JSON，需配置对应数据库/Redis 等后端依赖 |
| `GET /chat`                 | 普通文本                                         |
| `GET /chat/stream`          | SSE，页面展示原始事件内容                        |
| `GET /chat/llm?message=...` | LLM 文本流，需配置后端模型服务                   |

流式读取不设固定超时、不自动重试，使用 `TextDecoder` 处理跨块 UTF-8 字符；停止或离开页面时通过 `AbortController` 取消连接。后端返回 HTTP 错误、连接失败和超时都会显示在界面中。LLM 接口目前可能在 HTTP 200 流内部输出 `Error generating response`，这种情况会原样显示，需结合后端日志排查。

如需更改 API 地址，将 `.env.example` 复制为 `.env.local`，设置 `VITE_API_BASE_URL` 后重启开发服务器。可使用绝对地址（如 `https://api.example.com/`）或以 `/` 开头的根路径；跨域地址需由后端配置 CORS。前端环境变量会进入浏览器代码，不应放密钥。

生产部署不会使用 Vite 开发代理，需要部署层转发 `/api` 或设置构建时的 API 地址。使用浏览器 History 路由，托管服务器应将页面路径回退到 `index.html`，同时正确处理静态资源和 API 路径。

## 目录与扩展

```text
src/
  components/          # 工作台公共 UI、加载/错误/404 状态
  lib/
    http.ts            # ky 实例与错误提示
    query-client.ts    # QueryClient 默认策略
    knowledge.ts       # 文档类型与 query options
    search.ts          # 本地关键词检索
    stream.ts          # 后端流式请求
    read-stream.ts     # UTF-8 流读取
  routes/              # 目录式文件路由，仅放路由声明、校验与 loader
    __root.tsx
    index.tsx
    knowledge/
      index.tsx
      $documentId.tsx
    search/
      index.tsx
    requests/
      index.tsx
  pages/               # 页面 UI 与交互实现
    knowledge/
      index.tsx
      detail.tsx
    search/
      index.tsx
    requests/
      index.tsx
  routeTree.gen.ts     # 自动生成，提交到版本库，不手动编辑
  router.ts            # 路由实例与类型注册
  App.tsx              # 侧栏、导航、工作区布局
public/demo/           # 无后端也可访问的演示数据
tests/                # Node 内置测试：检索与流解码/中断
```

新增页面时，在 `src/routes/<模块>/` 中添加路由文件并导出 `Route`，开发服务器自动更新路由树。模块首页使用 `index.tsx`，动态参数使用 `$参数名.tsx`；需要模块级父布局时再添加 `route.tsx`。页面 UI 与交互放在 `src/pages/<模块>/`，跨页面公共组件放在 `components`。页面通过 `getRouteApi` 获取类型安全的路由数据，避免反向导入路由文件。Vite 插件启用自动代码拆分；生成文件已从 ESLint 和 Prettier 中排除。

文件路由接入方式参考 [TanStack Router Vite 文档](https://tanstack.com/router/latest/docs/installation/with-vite)；请求配置参考 [ky 官方文档](https://github.com/sindresorhus/ky)。项目安装的是 ky 2，使用 `baseUrl`，不要沿用 ky 1 的 `prefixUrl` 配置。
