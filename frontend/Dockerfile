# Simple Node.js container to serve frontend
FROM node:20-alpine

WORKDIR /app

# Install serve globally
RUN npm install -g serve

# Copy all files into /app
COPY . .

# Expose port 3000 inside container
EXPOSE 3000

# Serve current directory on port 3000
CMD ["serve", "-s", "/app", "-l", "3000"]
