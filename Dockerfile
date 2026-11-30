# Production Dockerfile for Render Cloud
FROM node:20-alpine

WORKDIR /app

# Copy backend package files
COPY backend/package*.json ./

# Install only production dependencies
RUN npm install --omit=dev

# Copy backend server code
COPY backend/server.js ./

# Set environment
ENV NODE_ENV=production
ENV PORT=5000

# Non-root user
USER node

EXPOSE 5000

CMD ["node", "server.js"]
