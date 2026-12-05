FROM node:22-bookworm-slim

# System deps for Playwright Chromium + Japanese fonts.
RUN apt-get update && apt-get install -y \
    ca-certificates \
    fonts-noto-cjk \
    wget \
    && rm -rf /var/lib/apt/lists/*

# Keep Playwright browser binaries in the mounted workspace so they persist
# across `docker compose run` executions.
ENV PLAYWRIGHT_BROWSERS_PATH=/app/.playwright

WORKDIR /app

COPY package*.json ./
RUN npm install --ignore-scripts \
    && npx playwright install-deps chromium \
    && rm -rf node_modules /root/.npm /var/lib/apt/lists/*
