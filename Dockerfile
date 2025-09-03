# Tahap 1: build dependencies
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Tahap 2: hanya runtime
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# COPY code from builder
COPY --from=builder /app .

EXPOSE 3000

# Jalankan perintah start dari package.json
CMD ["npm", "run", "start"]
