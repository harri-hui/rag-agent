# rag-agent 开发指南

本文件适用于整个仓库。默认用中文沟通，代码标识符沿用英文。项目是个人学习和演示用的全栈应用，优先交付能独立运行、便于理解和验证的小改动。

## 开始工作

- 先看 `git status --short`，保留用户已有改动。阅读目标模块及调用方，沿用相邻代码的组织方式。
- 只改任务涉及的文件。优先复用现有依赖和模块，有明确的复用需求再抽取共享包。新增依赖时说明用途，使用 `pnpm --filter <包名> add <依赖>`，同步更新锁文件。
- 跨端变更先核对请求路径、参数、响应类型、错误和取消行为，再同步修改服务端、前端调用及测试。改变启动方式或接口时更新对应文档。

## 本地开发

从仓库根目录执行命令。Node.js 和 pnpm 版本以 [`.mise.toml`](.mise.toml) 为准。使用 pnpm workspace，首次安装运行 `pnpm install --frozen-lockfile`。

| 目的                      | 命令                                                |
| ------------------------- | --------------------------------------------------- |
| 仅运行前端，默认端口 5173 | `pnpm --filter frontend dev`                        |
| 启动 PostgreSQL 和 Redis  | `docker compose -f docker/compose.local.yaml up -d` |
| 查看依赖服务状态          | `docker compose -f docker/compose.local.yaml ps`    |
| 仅运行后端，使用本地配置  | `pnpm --filter server start:dev`                    |
| 同时运行前后端            | `pnpm start`                                        |

前端知识库和检索页可独立运行。后端启动依赖 PostgreSQL 和 Redis。先在 `apps/server/.env.local` 配置 `DB_HOST`、`DB_PORT`、`DB_USERNAME`、`DB_PASSWORD`、`DB_DATABASE`、`REDIS_HOST` 和 `REDIS_PORT`。新数据库还需执行迁移。仅模型对话需要 Ollama 和 [ChatModule](apps/server/src/chat/chat.module.ts) 指定的模型。

## 前端 · apps/frontend

- 使用 React、Vite 和 TanStack Router。`src/routes/` 放路由声明、参数校验和 loader，`src/pages/` 放页面交互，`src/components/` 放共享组件。可分享的筛选和分页状态放到 URL。
- 路由变更后执行 `pnpm --filter frontend routes:generate`，检查并一并提交生成的 `src/routeTree.gen.ts`，不要手改。
- 在 `src/lib/` 封装请求。复用 [http.ts](apps/frontend/src/lib/http.ts) 的 `api` 和 `demoApi`，使用相对路径。路由 loader 和页面共享 TanStack Query 的 `queryOptions`，把 `signal` 传给请求。
- 保留加载、空结果、失败和取消状态。流式响应复用 `stream.ts` 与 `read-stream.ts`，保持 UTF-8 跨块解码，停止或离开页面时取消请求，避免自动重试生成请求。

## 后端 · apps/server

- 按业务组织 NestJS 模块，参考 `src/user/`。Controller 处理 HTTP，Service 负责业务逻辑，Repository 负责持久化。数据库、Redis、日志和配置复用 `src/common/`，通过依赖注入获取客户端。
- 请求体和查询参数使用 DTO 类及校验装饰器。全局 `ValidationPipe` 会转换参数并拒绝未声明字段。限制分页大小，排序字段使用白名单。
- 普通接口抛出合适的 NestJS HTTP 异常，由全局过滤器生成 `{ statusCode, message, timestamp, path }`。流式接口一旦开始写入，按流协议处理错误和断开，避免再次发送 JSON。
- Redis 缓存明确键前缀、过期时间和失效时机。当前 `/users/cached-profile` 的缓存未命中时读取模拟数据，验证数据库请使用 `GET /users`。

## 检索与模型

- 当前 `/knowledge` 和 `/search` 读取 `apps/frontend/public/demo/knowledge.json`。[检索逻辑](apps/frontend/src/lib/search.ts) 在浏览器内对查询词分词、去重，仅匹配 `ready` 文档的分块，按关键词命中率排序。`/chat/llm` 直接调用 Ollama，尚未接入检索结果。
- 修改检索时覆盖中文分词、重复词、草稿排除、无结果和 Top K。接入真实 RAG 时保留文档与分块的来源标识，分别验证召回结果和生成答案，明确无匹配时的行为。
- `GET /chat/stream` 返回模拟 SSE 事件，`GET /chat/llm?message=...` 返回纯文本流。联调时检查分块内容、首段到达和主动中断。模型错误目前可能出现在 HTTP 200 的正文中。

## 数据与部署

- TypeORM 保持 `synchronize: false`。表结构变更同步更新实体，在 `apps/server/src/common/database/migrations/` 新增迁移，检查 `up` 和 `down`，保留已应用的历史迁移。
- [迁移数据源](apps/server/src/common/database/typeorm.datasource.ts) 显式加载 `.env.local` 和 `.env`。执行前核对实际目标库，不能仅凭 `APP_ENV` 判断。先用下方命令查看状态，确认需要应用的迁移后将 `migration:show` 换为 `migration:run`。

  ```sh
  pnpm --filter server exec typeorm-ts-node-commonjs migration:show -d src/common/database/typeorm.datasource.ts
  ```

- 仓库中的部分 `.env` 文件已纳入版本控制。真实凭据放在被忽略的本地配置或部署环境中。不要把密钥放入 `VITE_*`、日志或示例。注意请求 URL 可能含用户提问。
- [本地 Compose](docker/compose.local.yaml) 目前只提供本地数据库和缓存；[生产 Compose](docker/compose.prod.yaml) 与 [环境示例](docker/.env.prod.example) 用于前端生产容器编排（后端与数据库后续接入）。生产部署需单独配置依赖地址和凭据，避免将数据库和 Redis 端口直接暴露到公网。
- Vite 开发代理会移除 `/api` 前缀并转发到 `localhost:3000`。生产环境需配置等效代理或构建时设置 `VITE_API_BASE_URL`。代理应及时转发流式数据，SPA 路由回退到 `index.html` 时排除 API 和静态资源。
- 发布前核对后端构建入口和环境。当前产物是 `dist/src/main.js`，`start:prod` 指向 `dist/main`。应用未设置 `APP_ENV` 时默认读取测试配置。修复后同步更新本条。

## 验证与交付

按改动范围选择检查。修复缺陷时优先补能复现问题的测试。仅改文档时检查格式、链接和命令即可。

| 改动范围       | 检查命令                                                                   |
| -------------- | -------------------------------------------------------------------------- |
| 前端           | `pnpm --filter frontend test`、`pnpm --filter frontend build`              |
| 后端           | `pnpm --filter server build`、`pnpm --filter server test --runInBand`      |
| 后端集成       | 使用隔离的测试库和 Redis，运行 `pnpm --filter server test:e2e --runInBand` |
| 跨端或共享配置 | `pnpm lint`、`pnpm -r run build`，再运行受影响的测试                       |
| 格式和差异     | `pnpm exec prettier --check <改动文件>`、`git diff --check`                |

前端测试位于 `apps/frontend/tests/*.test.ts`，后端单测放在 `src/**/*.spec.ts`。目前后端尚无单测，已有 E2E 仍断言模板首页。无测试用例或仅构建成功均不能视为接口验证通过。

交付时说明改动、验证结果、未验证项及必要的配置或迁移步骤。需要提交时遵循 Conventional Commits，沿用仓库的 Prettier、ESLint 和 Lefthook 配置。
