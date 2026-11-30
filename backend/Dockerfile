# Production image for Render and Local builds
FROM node:20-alpine

WORKDIR /app

# Copy package files (supports both root context and backend context)
COPY package*.json ./

# Install only production dependencies
RUN npm install --omit=dev

# Copy server.js (handles current directory)
COPY server.js ./

# Set environment variables
ENV NODE_ENV=production
ENV PORT=5000

# Non-root user
USER node

EXPOSE 5000

CMD ["node", "server.js"]
