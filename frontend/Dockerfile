# Build stage
FROM node:20-slim AS build

WORKDIR /app

# Set npm registry to be more resilient and use retries
RUN npm config set fetch-retry-maxtimeout 600000 && \
    npm config set fetch-retries 5

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

# Final stage - for development with hot reload
# We use slim again for better network compatibility on Windows
FROM node:20-slim

WORKDIR /app

# Copy node_modules from build stage
COPY --from=build /app/node_modules ./node_modules
COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
