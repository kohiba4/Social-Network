This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Then run the backend server
```bash
cd social-network/backend

go run .
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

recommended for go backend
```
backend
├── db
│   └── social_network.db         # Actual SQLite database file
├── pkg
│   ├── db
│   │   ├── migrations
│   │   │   └── sqlite
│   │   │       ├── 0001_create_users_table.up.sql
│   │   │       └── 0001_create_users_table.down.sql
│   │   └── sqlite
│   │       ├── sqlite.go         # Connect to DB + Apply Migrations
│   │       └── db.sql            # Optional: Initial schema if needed
│   ├── handlers
│   │   ├── auth.go               # Handlers: login, register
│   │   ├── user.go               # Handlers: user info, update profile
│   │   └── post.go               # Handlers: posts, likes, comments
│   ├── models
│   │   ├── user.go               # Structs + DB access logic (User)
│   │   └── post.go               # Structs + DB access logic (Post)
│   └── utils
│       └── auth.go               # Token generation, password hashing, etc.
└── server.go                     # Main server setup (routing, port, middleware)
```
```
social-network
├─ README.md
├─ backend
│  ├─ db
│  │  └─ social_network.db
│  ├─ pkg
│  │  ├─ db
│  │  │  ├─ images
│  │  │  │  ├─ 1746629805892193324.jpg
│  │  │  │  ├─ 1746630251371256422.jpg
│  │  │  │  ├─ 1749048548902901955.jpg
│  │  │  │  └─ 1750187003571250752.jpg
│  │  │  ├─ migrations
│  │  │  │  ├─ 000001_create_users_table.down.sql
│  │  │  │  ├─ 000001_create_users_table.up.sql
│  │  │  │  ├─ 000002_create_followers_table.down.sql
│  │  │  │  ├─ 000002_create_followers_table.up.sql
│  │  │  │  ├─ 000003_create_posts_table.down.sql
│  │  │  │  ├─ 000003_create_posts_table.up.sql
│  │  │  │  ├─ 000004_create_post_visibility_table.down.sql
│  │  │  │  ├─ 000004_create_post_visibility_table.up.sql
│  │  │  │  ├─ 000005_create_comments_table.down.sql
│  │  │  │  ├─ 000005_create_comments_table.up.sql
│  │  │  │  ├─ 000006_create_sessions_table.down.sql
│  │  │  │  ├─ 000006_create_sessions_table.up.sql
│  │  │  │  ├─ 000007_create_chats_table.down.sql
│  │  │  │  ├─ 000007_create_chats_table.up.sql
│  │  │  │  ├─ 000008_create_groups_tables.down.sql
│  │  │  │  ├─ 000008_create_groups_tables.up.sql
│  │  │  │  ├─ 000009_create_likes_table.down.sql
│  │  │  │  └─ 000009_create_likes_table.up.sql
│  │  │  ├─ migratoins
│  │  │  │  └─ sqlite
│  │  │  └─ sqlite
│  │  │     ├─ db.sql
│  │  │     └─ sqlite.go
│  │  ├─ handlers
│  │  │  ├─ auth.go
│  │  │  ├─ fetchPosts_handler.go
│  │  │  └─ post_handler.go
│  │  └─ models
│  │     ├─ post.go
│  │     └─ user.go
│  └─ server.go
├─ eslint.config.mjs
├─ go.mod
├─ go.sum
├─ next.config.ts
├─ package-lock.json
├─ package.json
├─ postcss.config.mjs
├─ public
│  ├─ file.svg
│  ├─ globe.svg
│  ├─ next.svg
│  ├─ vercel.svg
│  └─ window.svg
├─ src
│  ├─ app
│  │  ├─ api
│  │  │  ├─ auth
│  │  │  │  └─ login
│  │  │  │     └─ page.tsx
│  │  │  └─ posts
│  │  │     └─ route.ts
│  │  ├─ dashboard
│  │  │  └─ page.tsx
│  │  ├─ favicon.ico
│  │  ├─ globals.css
│  │  ├─ groups
│  │  │  └─ page.tsx
│  │  ├─ layout.tsx
│  │  ├─ messages
│  │  │  └─ page.tsx
│  │  ├─ notifications
│  │  │  └─ page.tsx
│  │  ├─ page.tsx
│  │  └─ ui
│  │     ├─ dashboard
│  │     │  ├─ nav-links.tsx
│  │     │  └─ sidenav.tsx
│  │     ├─ fonts.ts
│  │     ├─ global.css
│  │     └─ user-logo.tsx
│  ├─ components
│  │  ├─ post.tsx
│  │  └─ postList.tsx
│  ├─ lib
│  │  └─ api.ts
│  └─ types
│     └─ next-auth.d.ts
└─ tsconfig.json

```
```
social-network
├─ README.md
├─ backend
│  ├─ db
│  │  └─ social_network.db
│  ├─ pkg
│  │  ├─ db
│  │  │  ├─ images
│  │  │  │  ├─ 1746629805892193324.jpg
│  │  │  │  ├─ 1746630251371256422.jpg
│  │  │  │  ├─ 1749048548902901955.jpg
│  │  │  │  └─ 1750187003571250752.jpg
│  │  │  ├─ migrations
│  │  │  │  ├─ 000001_create_users_table.down.sql
│  │  │  │  ├─ 000001_create_users_table.up.sql
│  │  │  │  ├─ 000002_create_followers_table.down.sql
│  │  │  │  ├─ 000002_create_followers_table.up.sql
│  │  │  │  ├─ 000003_create_posts_table.down.sql
│  │  │  │  ├─ 000003_create_posts_table.up.sql
│  │  │  │  ├─ 000004_create_post_visibility_table.down.sql
│  │  │  │  ├─ 000004_create_post_visibility_table.up.sql
│  │  │  │  ├─ 000005_create_comments_table.down.sql
│  │  │  │  ├─ 000005_create_comments_table.up.sql
│  │  │  │  ├─ 000006_create_sessions_table.down.sql
│  │  │  │  ├─ 000006_create_sessions_table.up.sql
│  │  │  │  ├─ 000007_create_chats_table.down.sql
│  │  │  │  ├─ 000007_create_chats_table.up.sql
│  │  │  │  ├─ 000008_create_groups_tables.down.sql
│  │  │  │  ├─ 000008_create_groups_tables.up.sql
│  │  │  │  ├─ 000009_create_likes_table.down.sql
│  │  │  │  └─ 000009_create_likes_table.up.sql
│  │  │  ├─ migratoins
│  │  │  │  └─ sqlite
│  │  │  └─ sqlite
│  │  │     ├─ db.sql
│  │  │     └─ sqlite.go
│  │  ├─ handlers
│  │  │  ├─ auth.go
│  │  │  ├─ comment_handler.go
│  │  │  ├─ fetchPosts_handler.go
│  │  │  └─ post_handler.go
│  │  └─ models
│  │     ├─ post.go
│  │     └─ user.go
│  └─ server.go
├─ eslint.config.mjs
├─ go.mod
├─ go.sum
├─ next.config.ts
├─ package-lock.json
├─ package.json
├─ postcss.config.mjs
├─ public
│  ├─ file.svg
│  ├─ globe.svg
│  ├─ images
│  │  ├─ 1746629805892193324.jpg
│  │  ├─ 1746630251371256422.jpg
│  │  ├─ 1749048548902901955.jpg
│  │  └─ 1750187003571250752.jpg
│  ├─ next.svg
│  ├─ vercel.svg
│  └─ window.svg
├─ src
│  ├─ app
│  │  ├─ api
│  │  │  ├─ auth
│  │  │  │  └─ login
│  │  │  │     └─ page.tsx
│  │  │  └─ posts
│  │  │     ├─ [postId]
│  │  │     │  └─ comments
│  │  │     │     └─ route.ts
│  │  │     ├─ likes
│  │  │     │  └─ route.ts
│  │  │     └─ route.ts
│  │  ├─ dashboard
│  │  │  └─ page.tsx
│  │  ├─ favicon.ico
│  │  ├─ globals.css
│  │  ├─ groups
│  │  │  └─ page.tsx
│  │  ├─ layout.tsx
│  │  ├─ messages
│  │  │  └─ page.tsx
│  │  ├─ notifications
│  │  │  └─ page.tsx
│  │  ├─ page.tsx
│  │  └─ ui
│  │     ├─ dashboard
│  │     │  ├─ nav-links.tsx
│  │     │  ├─ sidenav.tsx
│  │     │  └─ skeleton.tsx
│  │     ├─ fonts.ts
│  │     ├─ global.css
│  │     └─ user-logo.tsx
│  ├─ components
│  │  ├─ post.tsx
│  │  ├─ postForm.tsx
│  │  └─ postList.tsx
│  ├─ lib
│  │  └─ api.ts
│  └─ types
│     └─ next-auth.d.ts
└─ tsconfig.json

```