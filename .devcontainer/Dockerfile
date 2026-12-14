FROM mcr.microsoft.com/devcontainers/typescript-node:5-26-trixie

RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
    --mount=type=cache,target=/var/lib/apt/lists,sharing=locked \
    rm -f /etc/apt/apt.conf.d/docker-clean \
    && apt-get update \
    && apt-get install -y --no-install-recommends nginx libnginx-mod-stream postgresql-client

RUN npm install -g pnpm@12.16.1 \
 && pnpm config set store-dir /pnpm-store --global
