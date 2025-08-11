# Uses official Golang image as our base image
FROM golang:1.24-alpine AS builder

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
