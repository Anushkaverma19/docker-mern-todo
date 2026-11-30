# Multi-stage or lightweight production image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files first to leverage Docker layer caching
COPY package*.json ./

# Install only production dependencies
RUN npm install --omit=dev

# Copy application source code
COPY server.js ./

# Set environment variables
ENV NODE_ENV=production
ENV PORT=5000

# Use non-root node user for security
USER node

# Expose backend port
EXPOSE 5000

# Start Express server
CMD ["node", "server.js"]
