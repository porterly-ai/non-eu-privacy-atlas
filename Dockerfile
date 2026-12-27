FROM node:22-alpine

WORKDIR /app

COPY package.json ./
COPY data ./data
COPY mcp ./mcp

USER node

ENTRYPOINT ["node", "/app/mcp/server.mjs"]
