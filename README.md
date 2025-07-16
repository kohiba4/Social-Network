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
social-network
├─ package.json
├─ go.mod
├─ eslint.config.mjs
├─ README.md
├─ backend
│  ├─ server.go
│  ├─ pkg
│  │  ├─ handlers
│  │  │  ├─ post_handler.go
│  │  │  ├─ auth.go
│  │  │  ├─ fetchPosts_handler.go
│  │  │  ├─ user_handler.go
│  │  │  ├─ comment_handler.go
│  │  │  └─ groups.go
│  │  ├─ db
│  │  │  ├─ images
│  │  │  │  ├─ 1746630251371256422.jpg
│  │  │  │  ├─ 1752570949387146185.jpg
│  │  │  │  ├─ 1750187003571250752.jpg
│  │  │  │  ├─ 1746629805892193324.jpg
│  │  │  │  └─ 1749048548902901955.jpg
│  │  │  ├─ sqlite
│  │  │  │  ├─ sqlite.go
│  │  │  │  └─ db.sql
│  │  │  └─ migrations
│  │  │     ├─ 000009_create_likes_table.down.sql
│  │  │     ├─ 000005_create_comments_table.down.sql
│  │  │     ├─ 000008_create_groups_tables.up.sql
│  │  │     ├─ 000009_create_likes_table.up.sql
│  │  │     ├─ 000006_create_sessions_table.down.sql
│  │  │     ├─ 000008_create_groups_tables.down.sql
│  │  │     ├─ 000001_create_users_table.up.sql
│  │  │     ├─ 000004_create_post_visibility_table.up.sql
│  │  │     ├─ 000007_create_chats_table.up.sql
│  │  │     ├─ 000005_create_comments_table.up.sql
│  │  │     ├─ 000007_create_chats_table.down.sql
│  │  │     ├─ 000003_create_posts_table.up.sql
│  │  │     ├─ 000001_create_users_table.down.sql
│  │  │     ├─ 000002_create_followers_table.down.sql
│  │  │     ├─ 000003_create_posts_table.down.sql
│  │  │     ├─ 000002_create_followers_table.up.sql
│  │  │     ├─ 000006_create_sessions_table.up.sql
│  │  │     └─ 000004_create_post_visibility_table.down.sql
│  │  ├─ models
│  │  │  ├─ group.go
│  │  │  ├─ user.go
│  │  │  └─ post.go
│  │  └─ services
│  │     ├─ group.go
│  │     ├─ user.go
│  │     └─ post.go
│  └─ db
├─ bun.lock
├─ tsconfig.json
├─ postcss.config.mjs
├─ social-network
│  ├─ package.json
│  ├─ go.mod
│  ├─ eslint.config.mjs
│  ├─ README.md
│  ├─ backend
│  │  ├─ server.go
│  │  ├─ pkg
│  │  │  ├─ handlers
│  │  │  │  ├─ post_handler.go
│  │  │  │  ├─ auth.go
│  │  │  │  ├─ fetchPosts_handler.go
│  │  │  │  └─ auth_handler.go
│  │  │  ├─ db
│  │  │  │  ├─ images
│  │  │  │  │  ├─ 1746630251371256422.jpg
│  │  │  │  │  ├─ 1746629805892193324.jpg
│  │  │  │  │  └─ 1749048548902901955.jpg
│  │  │  │  ├─ sqlite
│  │  │  │  │  ├─ sqlite.go
│  │  │  │  │  └─ db.sql
│  │  │  │  └─ migrations
│  │  │  │     ├─ 000005_create_comments_table.down.sql
│  │  │  │     ├─ 000008_create_groups_tables.up.sql
│  │  │  │     ├─ 000006_create_sessions_table.down.sql
│  │  │  │     ├─ 000008_create_groups_tables.down.sql
│  │  │  │     ├─ 000009_recreate_responses_table.down.sql
│  │  │  │     ├─ 000001_create_users_table.up.sql
│  │  │  │     ├─ 000004_create_post_visibility_table.up.sql
│  │  │  │     ├─ 000010_create_group_invitations_table.up.sql
│  │  │  │     ├─ 000007_create_chats_table.up.sql
│  │  │  │     ├─ 000005_create_comments_table.up.sql
│  │  │  │     ├─ 000007_create_chats_table.down.sql
│  │  │  │     ├─ 000003_create_posts_table.up.sql
│  │  │  │     ├─ 000001_create_users_table.down.sql
│  │  │  │     ├─ 000002_create_followers_table.down.sql
│  │  │  │     ├─ 000003_create_posts_table.down.sql
│  │  │  │     ├─ 000002_create_followers_table.up.sql
│  │  │  │     ├─ 000010_create_group_invitations_table.down.sql
│  │  │  │     ├─ 000006_create_sessions_table.up.sql
│  │  │  │     ├─ 000009_recreate_responses_table.up.sql
│  │  │  │     └─ 000004_create_post_visibility_table.down.sql
│  │  │  └─ models
│  │  │     ├─ user.go
│  │  │     └─ post.go
│  │  └─ db
│  ├─ tsconfig.json
│  ├─ postcss.config.mjs
│  ├─ next.config.ts
│  ├─ public
│  │  ├─ window.svg
│  │  ├─ file.svg
│  │  ├─ vercel.svg
│  │  ├─ globe.svg
│  │  └─ next.svg
│  ├─ package-lock.json
│  ├─ go.sum
│  └─ src
│     ├─ components
│     │  ├─ post.tsx
│     │  ├─ Modal.tsx
│     │  ├─ postList.tsx
│     │  └─ LoginPromptModal.tsx
│     ├─ types
│     │  └─ next-auth.d.ts
│     ├─ app
│     │  ├─ messages
│     │  │  └─ page.tsx
│     │  ├─ ui
│     │  │  ├─ fonts.ts
│     │  │  ├─ global.css
│     │  │  ├─ dashboard
│     │  │  │  ├─ sidenav.tsx
│     │  │  │  └─ nav-links.tsx
│     │  │  └─ user-logo.tsx
│     │  ├─ page.tsx
│     │  ├─ layout.tsx
│     │  ├─ api
│     │  │  ├─ auth
│     │  │  │  └─ login
│     │  │  │     └─ page.tsx
│     │  │  └─ posts
│     │  │     └─ route.ts
│     │  ├─ notifications
│     │  │  └─ page.tsx
│     │  ├─ globals.css
│     │  ├─ groups
│     │  │  └─ page.tsx
│     │  ├─ favicon.ico
│     │  ├─ cookies.txt
│     │  └─ dashboard
│     │     └─ page.tsx
│     └─ hooks
│        └─ useAuth.ts
├─ next.config.ts
├─ public
│  ├─ window.svg
│  ├─ file.svg
│  ├─ vercel.svg
│  ├─ globe.svg
│  └─ next.svg
├─ package-lock.json
├─ go.sum
├─ notes.txt
└─ src
   ├─ lib
   │  └─ api.ts
   ├─ components
   │  ├─ post.tsx
   │  ├─ ScrollButton.tsx
   │  ├─ postForm.tsx
   │  └─ postList.tsx
   ├─ types
   │  └─ next-auth.d.ts
   └─ app
      ├─ messages
      │  └─ page.tsx
      ├─ ui
      │  ├─ fonts.ts
      │  ├─ global.css
      │  ├─ dashboard
      │  │  ├─ sidenav.tsx
      │  │  ├─ nav-links.tsx
      │  │  └─ skeleton.tsx
      │  └─ user-logo.tsx
      ├─ page.tsx
      ├─ layout.tsx
      ├─ api
      │  ├─ auth
      │  │  └─ login
      │  │     └─ page.tsx
      │  ├─ user
      │  │  └─ [userId]
      │  │     ├─ followers
      │  │     │  └─ route.ts
      │  │     └─ postFetch
      │  │        └─ route.ts
      │  ├─ posts
      │  │  ├─ likes
      │  │  │  └─ route.ts
      │  │  ├─ route.ts
      │  │  └─ [postId]
      │  │     └─ comments
      │  │        └─ route.ts
      │  └─ groups
      │     └─ [groupId]
      │        └─ posts
      │           └─ route.ts
      ├─ notifications
      │  └─ page.tsx
      ├─ globals.css
      ├─ groups
      │  ├─ page.tsx
      │  └─ [id]
      │     └─ page.tsx
      ├─ favicon.ico
      └─ dashboard
         └─ page.tsx
```