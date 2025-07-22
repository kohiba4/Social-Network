### **🗂️ Project Phases**

1. **Planning & Setup**

2. **Database & Migrations**

3. **Backend Core (API, Auth, Websockets)**

4. **Frontend (UI, Auth, Integration)**

5. **Features: Profiles, Posts, Groups, Chats, Notifications**

6. **Containerization (Docker for FE & BE)**

7. **Testing & Deployment**

---

## **👥 Suggested Team Task Distribution**

### **🧑‍💻 Member 1: Database Architect & Backend Foundation**

* Create an **ERD (Entity Relationship Diagram)**.

* Design and implement **SQLite database schema**.

* Setup **migrations** (e.g. `golang-migrate`).

* Develop reusable DB utilities (`sqlite.go`).

* Work closely with Member 2 to ensure API endpoints match DB design.

### **🧑‍💻 Member 2: Backend Developer**

* Implement backend `server.go` logic:

  * Session & cookie-based **authentication**.

  * User registration & login endpoints.

  * REST APIs for posts, profiles, groups, follow requests, chat.

* Set up **Websockets** for real-time chat.

* Handle **image uploads** (JPEG, PNG, GIF).

* Assist in **Dockerizing backend**.

### **🧑‍💻 Member 3: Frontend Developer**

* Choose and set up a **JS framework** (e.g. Vue or Next.js).

* Build registration/login forms and profile UIs.

* Implement feed, follow requests, posts, and group browsing.

* Integrate WebSocket client for real-time chat.

* Work with Member 4 to consume APIs and ensure UX is smooth.

### **🧑‍💻 Member 4: Feature Integrator & UI/UX**

* Develop **notification system** (UX and functionality).

* UI logic for profile privacy, follower status, group invites.

* Implement post privacy levels (public, semi-private, private).

* Group event logic and RSVP features.

* Create reusable components (modals, dropdowns, cards, etc.).

### **🧑‍💻 Member 5: DevOps & QA Lead**

* Set up **Docker** containers for both frontend and backend.

* Manage **container networking** (link frontend to backend).

* Implement **testing** strategies for APIs, DB, and UI.

* Write CI scripts for building/testing (optional).

* Prepare documentation and deployment guides.

---

**📈 Task Progression Plan**

| Stage | Tasks | Assigned To |
| ----- | ----- | ----- |
| 📌 Week 1 | Project setup, ERD, DB schema, Docker base | 1, 5 |
| 🔐 Week 2 | Auth system (sessions, cookies), DB migration logic | 1, 2 |
| 🧩 Week 3 | Basic frontend login/registration/profile, API integration | 3, 4 |
| 📣 Week 4 | Post system, feed display, image handling, privacy logic | 2, 3, 4 |
| 🧑‍🤝‍🧑 Week 5 | Follower/following, profile toggles, group logic | 2, 3, 4 |
| 💬 Week 6 | WebSocket-based chat, emoji support, group chats | 2, 3 |
| 🔔 Week 7 | Notification system, group events, final polish | 4, 5 |
| 📦 Week 8 | Full Docker integration, testing, documentation | 5 |

---

✅ **Where to Start**

**✅ Phase-by-Phase Guide: From Start to Finish.**

**👥 Team Member Assignment Overview.**

| Member | Responsibility Domain |
| ----- | ----- |
| **Member 1** | **Database schema, ERD, migrations** |
| **Member 2** | **Backend logic, API routes, session/auth** |
| **Member 3** | **Frontend (UI, routing, API consumption)** |
| **Member 4** | **Feature logic (posts, groups, chat, notifications UI)** |
| **Member 5** | **DevOps, Docker, testing, CI/CD, deployment** |

---

**📍 PHASE 1: Project Initialization (All Members):**

**Tasks (Day 1–2)**

| Task | Assigned To |
| ----- | ----- |
| **Create Git repo, initialize project folders** | **All** |
| **Finalize tech stack: Next.js, Go, SQLite, Docker** | **All** |
| **Agree on naming conventions, commit structure, branches** | **All** |
| **Assign a Kanban/Trello board** | **Member 5** |

---

## **⚙️ PHASE 2: Database Schema & Migrations**

### **Tasks (Day 3–5)**

| Task | Assigned To |
| ----- | ----- |
| **Draw ERD (Users, Posts, Follows, Groups, Events, Notifications, Sessions)** | **Member 1** |
| **Create `migrations/sqlite/` folder structure** | **Member 1** |
| **Write migration files (`.up.sql` / `.down.sql`)** | **Member 1** |
| **Implement `sqlite.go` (open connection, run migration)** | **Member 1** |

---

## **🧱 PHASE 3: Backend Foundation**

### **Tasks (Day 6–9)**

| Task | Assigned To |
| ----- | ----- |
| **Create `server.go` with HTTP router (e.g., `net/http`)** | **Member 2** |
| **Organize folders: `auth/`, `posts/`, `chat/`, etc.** | **Member 2** |
| **Implement basic health check endpoint (`/ping`)** | **Member 2** |
| **Setup cookie/session middleware (use `uuid` and `bcrypt`)** | **Member 2** |
| **Integrate DB (via `sqlite.go`) into backend logic** | **Member 2** |

---

## **📦 PHASE 4: Docker & DevOps**

### **Tasks (Parallel to Phases 2–3)**

| Task | Assigned To |
| ----- | ----- |
| **Create `Dockerfile` for backend** | **Member 5** |
| **Create `Dockerfile` for frontend** | **Member 5** |
| **Create `docker-compose.yml` to run both containers \+ DB** | **Member 5** |
| **Set up `.env` file handling** | **Member 5** |
| **Add README instructions to run project locally** | **Member 5** |

---

## **🧩 PHASE 5: Frontend Scaffolding**

### **Tasks (Day 10–13)**

| Task | Assigned To |
| ----- | ----- |
| **Initialize Next.js project** | **Member 3** |
| **Setup routing: `/login`, `/register`, `/profile`, `/feed`, etc.** | **Member 3** |
| **Connect to backend via fetch/axios** | **Member 3** |
| **Setup TailwindCSS or Chakra UI for styling** | **Member 3** |
| **Create reusable UI components (Header, Button, Modal)** | **Member 3** |

---

## **🔐 PHASE 6: Authentication System**

### **Tasks (Day 14–17)**

| Task | Assigned To |
| ----- | ----- |
| **Backend: Create `/register` and `/login` handlers** | **Member 2** |
| **Backend: Validate input, hash passwords, generate sessions** | **Member 2** |
| **Frontend: Implement Login/Register forms** | **Member 3** |
| **Frontend: Store session via cookies** | **Member 3** |
| **Backend: Middleware to protect routes** | **Member 2** |

---

## **🧑‍🤝‍🧑 PHASE 7: Core Features \- Users, Profiles, Followers**

### **Tasks (Day 18–21)**

| Task | Assigned To |
| ----- | ----- |
| **Backend: Profile endpoints (GET/PUT)** | **Member 2** |
| **Backend: Follow/Unfollow logic** | **Member 2** |
| **Frontend: Profile view/edit page** | **Member 3** |
| **Frontend: View followers/following** | **Member 4** |
| **Frontend: Send/accept/decline follow requests** | **Member 4** |

---

## **📝 PHASE 8: Posts System**

### **Tasks (Day 22–25)**

| Task | Assigned To |
| ----- | ----- |
| **Backend: Create/read posts** | **Member 2** |
| **Backend: Handle image/GIF uploads** | **Member 2** |
| **Backend: Respect post privacy logic** | **Member 2** |
| **Frontend: Post creation form** | **Member 3** |
| **Frontend: Display feed based on visibility** | **Member 4** |

---

## 

## **👥 PHASE 9: Groups & Events**

### **Tasks (Day 26–30)**

| Task | Assigned To |
| ----- | ----- |
| **Backend: CRUD groups, invites, joins** | **Member 2** |
| **Backend: Create/read group posts, comments** | **Member 2** |
| **Backend: Group events with RSVP** | **Member 2** |
| **Frontend: Group page (join/invite/leave)** | **Member 4** |
| **Frontend: Event form \+ RSVP UI** | **Member 4** |

---

## **💬 PHASE 10: Chat & WebSocket Integration**

### **Tasks (Day 31–34)**

| Task | Assigned To |
| ----- | ----- |
| **Backend: Setup WebSocket endpoint** | **Member 2** |
| **Backend: Handle private and group messaging** | **Member 2** |
| **Frontend: WebSocket connection handler** | **Member 3** |
| **Frontend: Private chat UI, emoji support** | **Member 4** |

---

## **🔔 PHASE 11: Notifications**

### **Tasks (Day 35–37)**

| Task | Assigned To |
| ----- | ----- |
| **Backend: Create notification table** | **Member 1** |
| **Backend: Trigger notifications on follow/group/event** | **Member 2** |
| **Frontend: Global notification bar/component** | **Member 4** |
| **Frontend: Accept/decline buttons within notifications** | **Member 4** |

---

## **✅ PHASE 12: Final Dockerization, Testing & Deployment**

### **Tasks (Day 38–42)**

| Task | Assigned To |
| ----- | ----- |
| **Write integration tests for APIs (Go)** | **Member 5** |
| **Create CI/CD pipeline (e.g., GitHub Actions)** | **Member 5** |
| **Finalize Docker setup and test local build** | **Member 5** |
| **Ensure `.env` is used properly** | **Member 5** |
| **Document all build/run/test commands** | **Member 5** |

---

**🧾 PHASE 13: Final Review & Polish**

| Task | Assigned To |
| ----- | ----- |
| **Test full login → post → follow → chat → group → event cycle** | **All** |
| **Code cleanup, remove debug logs** | **All** |
| **Prepare for demo: short walkthrough video or guide** | **Member 3 & 4** |
| **Submit documentation \+ Docker instructions** | **Member 5** |

