This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started social network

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
├─ README-profile.md
├─ README.md
├─ backend
│  ├─ db
│  │  └─ social_network.db
│  ├─ pkg
│  │  ├─ db
│  │  │  ├─ images
│  │  │  │  ├─ 1751537208763817700.jpg
│  │  │  │  ├─ 1751537570638140200.jpg
│  │  │  │  ├─ 1751805717129860000.jpg
│  │  │  │  ├─ 1751805724571478500.jpg
│  │  │  │  ├─ 1751805739477131900.jpg
│  │  │  │  ├─ 1751805837480983500.jpg
│  │  │  │  ├─ 1751805911125534100.jpg
│  │  │  │  ├─ 1753190458243619577.gif
│  │  │  │  ├─ 1753689613952724123.jpg
│  │  │  │  ├─ 1753774966940708512.jpg
│  │  │  │  ├─ 1753775944210104094.jpg
│  │  │  │  ├─ 1753785789371437033.jpg
│  │  │  │  ├─ avatar_20_1752749997.jpg
│  │  │  │  └─ avatar_20_1752750048.jpg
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
│  │  │  │  ├─ 000009_recreate_responses_table.down.sql
│  │  │  │  ├─ 000009_recreate_responses_table.up.sql
│  │  │  │  ├─ 000010_create_group_invitations_table.down.sql
│  │  │  │  ├─ 000010_create_group_invitations_table.up.sql
│  │  │  │  ├─ 000011_add_column_users_table.down.sql
│  │  │  │  ├─ 000011_add_column_users_table.up.sql
│  │  │  │  ├─ 000012_create_notifications_table.down.sql
│  │  │  │  ├─ 000012_create_notifications_table.up.sql
│  │  │  │  ├─ 000013_create_likes_table.down.sql
│  │  │  │  ├─ 000013_create_likes_table.up.sql
│  │  │  │  ├─ 000014_add_column_chats_table.down.sql
│  │  │  │  ├─ 000014_add_column_chats_table.up.sql
│  │  │  │  ├─ 000015_recreate_invitations_table.down.sql
│  │  │  │  ├─ 000015_recreate_invitations_table.up.sql
│  │  │  │  ├─ 000016_recreate_responses_table2.down.sql
│  │  │  │  └─ 000016_recreate_responses_table2.up.sql
│  │  │  └─ sqlite
│  │  │     └─ sqlite.go
│  │  ├─ handlers
│  │  │  ├─ auth.go
│  │  │  ├─ auth_handler.go
│  │  │  ├─ chat.go
│  │  │  ├─ comment_handler.go
│  │  │  ├─ events.go
│  │  │  ├─ fetchPosts_handler.go
│  │  │  ├─ follow_requests.go
│  │  │  ├─ groups.go
│  │  │  ├─ middleware.go
│  │  │  ├─ notifications.go
│  │  │  ├─ post_handler.go
│  │  │  ├─ profile.go
│  │  │  ├─ session.go
│  │  │  ├─ user_handler.go
│  │  │  ├─ users.go
│  │  │  └─ websockets.go
│  │  ├─ models
│  │  │  ├─ chat.go
│  │  │  ├─ group.go
│  │  │  ├─ notification.go
│  │  │  ├─ post.go
│  │  │  ├─ profiles.go
│  │  │  └─ user.go
│  │  └─ services
│  │     ├─ chat.go
│  │     ├─ group.go
│  │     ├─ post.go
│  │     └─ user.go
│  ├─ server.go
│  └─ uploads
│     ├─ avatars
│     │  ├─ 1752764657009235900.jpg
│     │  ├─ 1752770819460389300.png
│     │  ├─ 1752772565997644800.jpg
│     │  ├─ 1752852862449910900.png
│     │  ├─ 1752856415470732100.png
│     │  ├─ 1752856440043046700.png
│     │  ├─ 1752856472694937100.png
│     │  ├─ 1752931968894640400.png
│     │  ├─ avatar_14_1753027553.jpg
│     │  ├─ avatar_1_1752771013.png
│     │  ├─ avatar_1_1752771669.jpg
│     │  ├─ avatar_20_1752765903.jpg
│     │  └─ avatar_6_1752866564.jpg
│     └─ covers
│        ├─ cover_14_1753026698.jpg
│        ├─ cover_14_1753026717.jpg
│        ├─ cover_14_1753027403.jpg
│        ├─ cover_14_1753028362.jpg
│        ├─ cover_14_1753029216.jpg
│        ├─ cover_1_1752771026.jpg
│        ├─ cover_20_1752676922.jpg
│        ├─ cover_20_1752742092.png
│        ├─ cover_20_1752762787.png
│        ├─ cover_21_1752765416.jpg
│        ├─ cover_2_1752772598.jpg
│        ├─ cover_2_1752772656.jpg
│        ├─ cover_4_1752856530.jpg
│        ├─ cover_6_1752866578.jpg
│        └─ cover_7_1752932038.jpg
├─ bun.lock
├─ components.json
├─ delete.txt
├─ eslint.config.mjs
├─ go.mod
├─ go.sum
├─ next.config.ts
├─ notes.txt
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
│  │  │  ├─ groups
│  │  │  │  └─ [groupId]
│  │  │  │     └─ posts
│  │  │  │        ├─ likes
│  │  │  │        │  └─ route.ts
│  │  │  │        └─ route.ts
│  │  │  ├─ posts
│  │  │  │  ├─ [postId]
│  │  │  │  │  └─ comments
│  │  │  │  │     └─ route.ts
│  │  │  │  ├─ likes
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ route.ts
│  │  │  └─ user
│  │  │     └─ [userId]
│  │  │        ├─ OwnPostFetch
│  │  │        │  └─ route.ts
│  │  │        ├─ followers
│  │  │        │  └─ route.ts
│  │  │        └─ postFetch
│  │  │           └─ route.ts
│  │  ├─ cookies.txt
│  │  ├─ dashboard
│  │  │  └─ page.tsx
│  │  ├─ favicon.ico
│  │  ├─ globals.css
│  │  ├─ groups
│  │  │  ├─ [id]
│  │  │  │  └─ page.tsx
│  │  │  └─ page.tsx
│  │  ├─ layout.tsx
│  │  ├─ messages
│  │  │  └─ page.tsx
│  │  ├─ notifications
│  │  │  └─ page.tsx
│  │  ├─ page.tsx
│  │  ├─ profile
│  │  │  └─ page.tsx
│  │  ├─ ui
│  │  │  ├─ dashboard
│  │  │  │  ├─ nav-links.tsx
│  │  │  │  ├─ sidenav.tsx
│  │  │  │  └─ skeleton.tsx
│  │  │  ├─ fonts.ts
│  │  │  ├─ global.css
│  │  │  └─ user-logo.tsx
│  │  └─ users
│  │     ├─ [userid]
│  │     │  └─ page.tsx
│  │     └─ page.tsx
│  ├─ components
│  │  ├─ EditProfilePopup.tsx
│  │  ├─ HydrationSafe.tsx
│  │  ├─ LoginPromptModal.tsx
│  │  ├─ Modal.tsx
│  │  ├─ NotificationContext.tsx
│  │  ├─ Notifications.tsx
│  │  ├─ ProfileComponent.tsx
│  │  ├─ ScrollButton.tsx
│  │  ├─ UserAvatar.tsx
│  │  ├─ app-sidebar.tsx
│  │  ├─ calendars.tsx
│  │  ├─ chatbox.tsx
│  │  ├─ date-picker.tsx
│  │  ├─ nav-favorites.tsx
│  │  ├─ nav-main.tsx
│  │  ├─ nav-projects.tsx
│  │  ├─ nav-secondary.tsx
│  │  ├─ nav-user.tsx
│  │  ├─ nav-workspaces.tsx
│  │  ├─ post.tsx
│  │  ├─ postForm.tsx
│  │  ├─ postList.tsx
│  │  ├─ profilesList.tsx
│  │  ├─ sidebar-left.tsx
│  │  ├─ sidebar-right.tsx
│  │  ├─ team-switcher.tsx
│  │  ├─ ui
│  │  │  ├─ avatar.tsx
│  │  │  ├─ breadcrumb.tsx
│  │  │  ├─ button.tsx
│  │  │  ├─ calendar.tsx
│  │  │  ├─ collapsible.tsx
│  │  │  ├─ dropdown-menu.tsx
│  │  │  ├─ input.tsx
│  │  │  ├─ popover.tsx
│  │  │  ├─ separator.tsx
│  │  │  ├─ sheet.tsx
│  │  │  ├─ sidebar.tsx
│  │  │  ├─ skeleton.tsx
│  │  │  └─ tooltip.tsx
│  │  ├─ user-logo.tsx
│  │  └─ usersList.tsx
│  ├─ hooks
│  │  ├─ use-mobile.ts
│  │  ├─ useAuth.ts
│  │  └─ useNotifications.ts
│  ├─ lib
│  │  ├─ api.ts
│  │  ├─ utils.ts
│  │  ├─ websocket.ts
│  │  └─ websocketContext.tsx
│  ├─ middleware.ts
│  └─ types
│     └─ next-auth.d.ts
└─ tsconfig.json

```