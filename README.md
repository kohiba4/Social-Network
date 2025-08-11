# 🌐 Social Network Platform

A full-stack social networking application built with modern web technologies, featuring real-time messaging, content sharing, and community interaction.

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://learn.reboot01.com/git/aelmouja/social-network)
[![Frontend](https://img.shields.io/badge/frontend-Next.js-black.svg)](https://nextjs.org/)
[![Backend](https://img.shields.io/badge/backend-Go-00ADD8.svg)](https://golang.org/)
[![Database](https://img.shields.io/badge/database-SQLite-003B57.svg)](https://www.sqlite.org/)

## 🚀 Core Features

### 👤 **User Management**
- **Secure Authentication** - Register and login with email/password
- **Profile Customization** - Upload avatars, edit personal information
- **Privacy Controls** - Toggle profile visibility (public/private)
- **Follow System** - Follow/unfollow users, manage connections

### 📝 **Content Creation**
- **Post Creation** - Share text posts with privacy settings
- **Image Sharing** - Upload and share images with posts
- **Comment System** - Engage with posts through comments
- **Like System** - Like/unlike posts and comments

### 👥 **Groups & Communities**
- **Group Creation** - Create public/private groups
- **Group Management** - Invite members, approve join requests
- **Group Posts** - Share content within groups
- **Event Planning** - Create and manage group events with RSVP

### 💬 **Real-time Communication**
- **Private Messaging** - One-on-one chat with real-time updates
- **Group Chat** - Multi-user conversations within groups
- **Typing Indicators** - See when users are typing
- **Message Status** - Read/unread message tracking
- **Online Status** - See who's currently online

### 🔔 **Notifications**
- **Real-time Alerts** - Instant notifications for interactions
- **Follow Requests** - Get notified of new follow requests
- **Group Invites** - Receive group invitation notifications
- **Message Alerts** - New message notifications

### 🎨 **User Experience**
- **Responsive Design** - Works seamlessly on desktop and mobile
- **Infinite Scroll** - Smooth content loading
- **Modern UI** - Clean, intuitive interface with smooth animations

## 🛠️ Technology Stack

### **Frontend**
- **Framework**: [Next.js 15](https://nextjs.org/) (React-based)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: NextAuth.js
- **Real-time**: WebSocket connections
- **UI Components**: shadcn/ui
- **Icons**: Lucide React, FontAwesome

### **Backend**
- **Language**: Go (Golang)
- **Framework**: Gorilla Mux (HTTP router)
- **WebSocket**: Gorilla WebSocket
- **Database**: SQLite with migrations
- **Authentication**: JWT sessions with cookies
- **File Upload**: Native Go file handling

### **DevOps & Tools**
- **Containerization**: Docker & Docker Compose
- **Development**: Air (Go hot reload)
- **Database Migration**: Custom Go migration system
- **Version Control**: Git

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v18 or higher)
- **Go** (v1.21 or higher)
- **Docker** (optional, for containerized setup)

### 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://learn.reboot01.com/git/aelmouja/social-network.git
   cd social-network
   ```

2. **Frontend Setup**
   ```bash
   # Install dependencies
   npm install
   
   # Start development server
   npm run dev
   ```
   
   The frontend will be available at [http://localhost:3000](http://localhost:3000)

3. **Backend Setup**
   ```bash
   # Navigate to backend directory
   cd backend
   
   # Download Go dependencies
   go mod download
   
   # Start the server
   go run .
   ```
   
   The backend API will be available at [http://localhost:8080](http://localhost:8080)

### 🐳 Docker Setup

For a containerized environment:

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

## 🏗️ Project Structure

```
social-network/
├── 📁 src/                    # Frontend source code
│   ├── 📁 app/               # Next.js app directory
│   ├── 📁 components/        # React components
│   ├── 📁 hooks/            # Custom React hooks
│   ├── 📁 lib/              # Utility functions
│   └── 📁 types/            # TypeScript type definitions
├── 📁 backend/               # Backend source code
│   ├── 📁 pkg/              # Go packages
│   │   ├── 📁 handlers/     # HTTP request handlers
│   │   ├── 📁 models/       # Data models
│   │   ├── 📁 services/     # Business logic
│   │   └── 📁 db/           # Database utilities
│   └── 📄 server.go         # Main server file
├── 📁 public/               # Static assets
├── 📄 docker-compose.yml    # Docker configuration
├── 📄 Dockerfile           # Frontend Docker image
└── 📄 README.md            # This file
```

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000
```

### Database

The SQLite database is automatically created and migrated when you start the backend server for the first time.

## 📡 API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/logout` - User logout

### Posts
- `GET /api/posts/{userId}/postFetch` - Fetch user posts
- `POST /api/posts` - Create new post
- `POST /api/posts/{postId}/{userId}/like` - Like/unlike post

### Groups
- `GET /api/groups` - Get all groups
- `POST /api/groups` - Create new group
- `GET /api/groups/{id}` - Get group details
- `POST /api/groups/{id}/invite` - Invite user to group

### Real-time
- `WS /ws` - WebSocket connection for real-time features

## 👥 Team

- **[aelmouja](https://learn.reboot01.com/git/aelmouja)** - Ayoub El moujahid
- **[yyahya](https://learn.reboot01.com/git/yyahya)** - Yousif Yahya
- **[babdulja](https://learn.reboot01.com/git/babdulja)** - Bayan Alhashimi
- **[zasaeed](https://learn.reboot01.com/git/zasaeed)** - Zainab Saeed
- **[bsalman](https://learn.reboot01.com/git/bsalman)** - Basma Salman

## 🙏 Acknowledgments

- Built as part of the [Reboot01](https://reboot01.com/) software development program
- Special thanks to the instructors and mentors
- Inspired by modern social media platforms

---

<div align="center">
  <p>Made with ❤️ by the Social Network Team</p>
  <p><em>Fuck Social-Network :)</em></p>
</div>
