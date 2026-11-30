# Self-contained Production Dockerfile for Render
FROM node:20-alpine

WORKDIR /app

# Copy package files from backend directory
COPY backend/package*.json ./

# Install dependencies
RUN npm install --omit=dev

# Copy server code from backend directory
COPY backend/server.js ./

# Set Environment
ENV NODE_ENV=production
ENV PORT=5000

USER node

EXPOSE 5000

CMD ["node", "server.js"]
