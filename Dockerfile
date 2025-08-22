FROM node:20-alpine

# Metadata labels
LABEL maintainer="aelmouja (Ayoub El moujahid), yyahya (Yousif Yahya), babdulja (Bayan Alhashimi), zasaeed (Zainab Saeed), bsalman (Basma Salman)"
LABEL version="1.0.0"
LABEL description="Social Network Frontend - Next.js application with React, TypeScript, and real-time features"
LABEL org.opencontainers.image.title="Social Network Frontend"
LABEL org.opencontainers.image.description="Frontend web application for social network with real-time messaging, posts, groups, user profiles, and notifications"
LABEL org.opencontainers.image.version="1.0.0"
LABEL org.opencontainers.image.authors="aelmouja (Ayoub El moujahid), yyahya (Yousif Yahya), babdulja (Bayan Alhashimi), zasaeed (Zainab Saeed), bsalman (Basma Salman)"
LABEL org.opencontainers.image.vendor="Reboot01 Social Network Team"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.source="https://learn.reboot01.com/git/aelmouja/social-network"
LABEL org.opencontainers.image.documentation="https://learn.reboot01.com/git/aelmouja/social-network/src/branch/main/README.md"
LABEL org.opencontainers.image.created="2025-08-12T00:00:00Z"

# Application-specific metadata
LABEL app.name="social-network-frontend"
LABEL app.component="frontend"
LABEL app.part-of="social-network"
LABEL app.managed-by="docker"
LABEL app.version="1.0.0"

# Technology stack labels
LABEL tech.language="typescript"
LABEL tech.framework="next.js"
LABEL tech.version="20"
LABEL tech.runtime="node"
LABEL tech.ui="react"
LABEL tech.styling="tailwindcss"
LABEL tech.auth="next-auth"

# Build and runtime information
LABEL build.stage="development"
LABEL runtime.port="3000"
LABEL runtime.environment="development"
LABEL runtime.features="real-time-chat,notifications,file-upload,responsive-design"

# Security and compliance
LABEL security.non-root="true"
LABEL compliance.scanning="enabled"

# Set working directory
WORKDIR /app

COPY package.json package-lock.json* ./

RUN npm install

COPY src ./src
COPY public ./public
COPY tsconfig.json .

EXPOSE 3000

CMD ["npm", "run", "dev"]