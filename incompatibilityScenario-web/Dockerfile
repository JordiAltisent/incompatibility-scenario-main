# Base image
FROM node:20-alpine

# Set working directory
WORKDIR /incompatibilityscenario

# Copy dependency files
COPY package*.json yarn.lock ./

# Install dependencies AS ROOT
RUN yarn install --frozen-lockfile --ignore-scripts

# Copy app source
COPY . .

# Create Angular cache dir and fix permissions
RUN mkdir -p /tmp/angular-cache \
 && chown -R node:node /incompatibilityscenario /tmp/angular-cache

# Move Angular cache to writable location
ENV NG_CACHE_PATH=/tmp/angular-cache

# Switch to non-root user
USER node

# Expose port
EXPOSE 4300

# Start server (use yarn since you installed with it)
CMD ["yarn", "server"]
