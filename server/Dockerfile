
# Stage 1: Install production dependencies
FROM node:24-alpine AS dependencies

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

# Stage 2: Production runtime
FROM node:24-alpine AS production

ENV NODE_ENV=production

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

# Run as a non-root user
USER node

EXPOSE 8000

CMD ["npm", "start"]
