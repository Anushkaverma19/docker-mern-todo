# Root Dockerfile for Render (Root Directory must be EMPTY in Render settings)
# Build context = repo root, so we reference backend/ subdirectory
FROM node:20-alpine

WORKDIR /app

# Copy package files from backend/
COPY backend/package*.json ./

# Install production dependencies only
RUN npm install --omit=dev

# Copy application code from backend/
COPY backend/server.js ./

# Environment
ENV NODE_ENV=production
ENV PORT=5000

# Non-root user for security
USER node

EXPOSE 5000

CMD ["node", "server.js"]
