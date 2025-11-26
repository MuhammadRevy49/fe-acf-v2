# Tahap 1: build dependencies
FROM node:20-alpine3.21 AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

# ARG untuk variabel build-time (client-side)
ARG NEXT_PUBLIC_API_HOST
ENV NEXT_PUBLIC_API_HOST=$NEXT_PUBLIC_API_HOST

COPY . .
RUN npm run build:standalone

# Tahap 2: hanya runtime
FROM node:20-alpine3.21 AS runner

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

WORKDIR /app

# COPY code from builder
COPY --from=builder --chown=nextjs:nodejs /app/dist ./

# Set hostname and port
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

USER nextjs
EXPOSE 3000

# Jalankan perintah start dari package.json
CMD ["node", "./server.js"]
