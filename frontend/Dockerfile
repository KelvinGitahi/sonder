# Use slim for better compatibility
FROM node:20-slim

WORKDIR /app

# Enable corepack to use pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# Set pnpm registry and retry settings
RUN pnpm config set fetch-retries 5 && \
    pnpm config set fetch-retry-maxtimeout 600000

# Copy only dependency files first
COPY package.json pnpm-lock.yaml* ./

# Install dependencies
# If pnpm-lock.yaml doesn't exist, it will create one
RUN pnpm install

# Copy the rest of the code
COPY . .

EXPOSE 5173

# Use pnpm to run the dev server
CMD ["pnpm", "run", "dev", "--", "--host", "0.0.0.0"]
