# ========== Stage 1: 构建阶段（仅在编译期使用，不会进入最终运行镜像） ==========
FROM node:24-alpine AS builder
WORKDIR /app

# 锁定 pnpm 版本与根目录 .mise.toml 保持一致，避免不同环境版本差异
ARG PNPM_VERSION=11.28.7
RUN npm install -g pnpm@${PNPM_VERSION}

# 利用 pnpm fetch 专为 Docker 设计的分层缓存机制：
# 1. 只拷贝 pnpm-workspace.yaml 和 pnpm-lock.yaml，无需列举任何子包 package.json
# 2. 只要锁文件未变更，最耗时的网络下载层（pnpm fetch）会 100% 命中 Docker 缓存
COPY pnpm-workspace.yaml pnpm-lock.yaml ./
RUN pnpm fetch

# 再拷贝项目源码（由根目录 .dockerignore 排除无关文件与密钥）
# 后续无论新增多少 packages/* 或 libs/*，这里都无需修改 Dockerfile
COPY . .

# 离线安装：直接从上一层已下载好的本地 store 硬链接到 node_modules，无需再次联网
RUN pnpm install --offline --frozen-lockfile --filter frontend...
RUN pnpm --filter frontend build


# ========== Stage 2: 运行阶段（极简 + 非 root 安全基线） ==========
# nginxinc/nginx-unprivileged 默认以非 root 用户运行并监听 8080 端口，符合企业安全规范
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime

# 限制 envsubst 仅替换 API_UPSTREAM，防止误伤 Nginx 配置里的 $uri、$host 等内置变量
ENV NGINX_ENVSUBST_FILTER=^API_UPSTREAM$

# 默认上游地址指向 Compose 网络中的后端服务名；本地单独测试时可通过 -e 覆盖
ENV API_UPSTREAM=server:3000

# 放入 Nginx 模板（容器启动时自动渲染为 /etc/nginx/conf.d/default.conf）
COPY apps/frontend/default.conf.template /etc/nginx/templates/default.conf.template

# 只从构建阶段拷贝静态产物 dist，源码与 node_modules 全部丢弃
COPY --from=builder /app/apps/frontend/dist /usr/share/nginx/html

EXPOSE 8080

# 容器健康检查探针，供 Docker / Compose / 编排系统判定前端容器是否就绪
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
