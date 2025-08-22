# Uses official Golang image as our base image
FROM golang:1.24-alpine AS builder

# Metadata labels
LABEL maintainer="aelmouja (Ayoub El moujahid), yyahya (Yousif Yahya), babdulja (Bayan Alhashimi), zasaeed (Zainab Saeed), bsalman (Basma Salman)"
LABEL version="1.0.0"
LABEL description="Social Network Backend API - Go microservice with SQLite database"
LABEL org.opencontainers.image.title="Social Network API"
LABEL org.opencontainers.image.description="Backend API for social network application with real-time messaging, posts, groups, and user management"
LABEL org.opencontainers.image.version="1.0.0"
LABEL org.opencontainers.image.authors="aelmouja (Ayoub El moujahid), yyahya (Yousif Yahya), babdulja (Bayan Alhashimi), zasaeed (Zainab Saeed), bsalman (Basma Salman)"
LABEL org.opencontainers.image.source="https://learn.reboot01.com/git/aelmouja/social-network"
LABEL org.opencontainers.image.documentation="https://learn.reboot01.com/git/aelmouja/social-network/src/branch/main/README.md"
LABEL org.opencontainers.image.created="2025-08-12T00:00:00Z"

# Application-specific metadata
LABEL app.name="social-network-api"
LABEL app.component="backend"
LABEL app.part-of="social-network"
LABEL app.managed-by="docker"
LABEL app.version="1.0.0"

# Technology stack labels
LABEL tech.language="go"
LABEL tech.version="1.24"
LABEL tech.database="sqlite"
LABEL tech.framework="gorilla-mux"
LABEL tech.websockets="gorilla-websocket"

# Build and runtime information
LABEL build.stage="development"
LABEL runtime.port="8080"
LABEL runtime.healthcheck="/ping"
LABEL runtime.features="websockets,real-time-chat,file-upload,notifications"

# Goes to app directory
WORKDIR /app

# CGO toolchain + SQLite headers for mattn/go-sqlite3
RUN apk add --no-cache build-base sqlite-dev

# Air for hot reload
RUN go install github.com/air-verse/air@latest

# Build with CGO on (Linux)
ENV CGO_ENABLED=1 GOOS=linux

# Copy Go files into directory
COPY go.* ./

RUN go mod download

# Copy entire source code
COPY . .

EXPOSE 8080

CMD ["air", "-c", ".air.toml"]
