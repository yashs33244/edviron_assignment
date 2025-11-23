FROM oven/bun:1

WORKDIR /app

# Copy package.json first to leverage Docker caching
COPY package.json ./

# Install dependencies
RUN bun install

# Copy application code
COPY . .

# Add next.config.js with output: 'standalone'
RUN if ! grep -q "output: 'standalone'" next.config.js; then \
    echo "module.exports = { ...require('./next.config.js'), output: 'standalone' };" > temp-config.js && \
    mv temp-config.js next.config.js; \
    fi

# Accept build arguments for Next.js public environment variables
ARG NEXT_PUBLIC_API_URL=http://localhost:4000
ARG NEXT_PUBLIC_PAYMENT_GATEWAY_URL=http://localhost:5001

# Set environment variables for the build
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_PAYMENT_GATEWAY_URL=${NEXT_PUBLIC_PAYMENT_GATEWAY_URL}

# Build the application
RUN bun run build

# Expose the port
EXPOSE 3000

# Use the standalone build output
CMD ["bun", "./node_modules/.bin/next", "start"] 