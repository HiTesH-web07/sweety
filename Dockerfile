FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Build the client, then drop the packages that only development needs.
RUN npm run build && npm prune --omit=dev

FROM node:22-slim
WORKDIR /app
COPY --from=build /app ./
USER node
EXPOSE 4000
CMD ["node", "server/index.js"]
