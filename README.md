<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

# Taskflow — Backend

A lightweight, Jira/Trello-inspired project management API built with **NestJS**, **PostgreSQL**, and **Prisma** — featuring JWT authentication with refresh token rotation, role-based board access, and real-time card updates over WebSockets (backed by Redis for multi-instance broadcasting on Vercel's serverless platform).

**Live API:** [https://taskflow-backend-9bsg.vercel.app](https://taskflow-backend-9bsg.vercel.app)

> This is a backend-only project (no frontend yet). Use a tool like Postman or Insomnia to interact with the endpoints below.

---

## Features

- **Authentication** — Register/login with bcrypt-hashed passwords, JWT access tokens, and rotating refresh tokens (hashed with SHA-256, stored server-side for revocation support)
- **Boards & Membership** — Create boards, invite members with roles (`ADMIN`, `MEMBER`, `VIEWER`), and enforce ownership-based permissions on every route
- **Lists & Cards** — Full Kanban structure: boards contain lists, lists contain cards, with position tracking for drag-and-drop ordering
- **Card Assignees** — Assign any board member to a card (assignees must already be board members — enforced server-side)
- **Comments** — Threaded comments per card, deletable only by their author
- **Activity Log** — Automatic, structured audit trail (JSON `old_value`/`new_value` diffs) for actions like priority changes, comments, and assignments
- **Real-time Updates** — Card changes broadcast instantly to everyone viewing that board via Socket.io, scoped to board-specific "rooms" so unrelated clients aren't notified
- **Security-conscious design** — Consistent `404` (not `403`) responses on unauthorized access to avoid leaking resource existence; passwords and hashes never exposed in API responses

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | NestJS (TypeScript) |
| Database | PostgreSQL ([Neon](https://neon.tech)) |
| ORM | Prisma 7 (driver adapters, no Rust engine) |
| Auth | Passport.js, JWT (`@nestjs/jwt`), bcrypt |
| Real-time | Socket.io + Redis adapter ([Upstash](https://upstash.com)) |
| Validation | class-validator / class-transformer |
| Hosting | Vercel (native WebSocket support, Fluid Compute) |

---

## Architecture Notes

A few decisions worth calling out for anyone reviewing this project:

- **Refresh tokens are hashed with SHA-256, not bcrypt.** bcrypt silently truncates input at 72 bytes, which caused every token sharing a payload prefix to collide during comparison. SHA-256 hashes the full string deterministically, which is what token-rotation lookups actually need.
- **Token rotation on every refresh.** Each `/auth/refresh-token` call invalidates the old refresh token and issues a new access/refresh pair, so a leaked token has a short window of usefulness.
- **Prisma Client is generated inside `src/`.** Prisma 7 requires a custom output path; generating outside `src/` meant the compiled `dist/` output (what Vercel actually deploys) didn't include it. Keeping it inside `src/` lets `tsc` treat it like any other source file.
- **Redis is used for WebSocket broadcasting, not caching.** Vercel's serverless functions can spin up multiple isolated instances; a client connected to Instance A never hears from a client update handled by Instance B unless both are listening to the same Redis pub/sub channel.

---

## API Overview

All protected routes require `Authorization: Bearer <access_token>`.

### Auth
| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Get an access + refresh token |
| POST | `/auth/refresh-token` | Exchange a refresh token for a new pair |
| GET | `/auth/profile` | Get the current user (protected) |

### Boards
| Method | Route | Description |
|---|---|---|
| POST | `/boards/create` | Create a board |
| GET | `/boards/all` | List boards you own or are a member of |
| GET | `/boards/:id` | Get a single board |
| PATCH | `/boards/:id` | Update a board (owner only) |
| DELETE | `/boards/:id` | Delete a board (owner only) |
| POST | `/boards/:id/members` | Add a member (owner only) |
| GET | `/boards/:id/members` | List members |
| DELETE | `/boards/:id/members/:userId` | Remove a member (owner only) |

### Lists
| Method | Route | Description |
|---|---|---|
| POST | `/boards/:boardId/lists` | Create a list (owner only) |
| GET | `/boards/:boardId/lists` | List all lists on a board |
| GET | `/boards/:boardId/lists/:id` | Get a single list |
| PATCH | `/lists/:id` | Update a list (owner only) |
| DELETE | `/lists/:id` | Delete a list (owner only) |

### Cards
| Method | Route | Description |
|---|---|---|
| POST | `/lists/:listId/cards` | Create a card (owner only) |
| GET | `/lists/:listId/cards` | List cards in a list |
| GET | `/cards/:id` | Get a single card |
| PATCH | `/cards/:id` | Update a card (owner only) |
| DELETE | `/cards/:id` | Delete a card (owner only) |

### Card Assignees
| Method | Route | Description |
|---|---|---|
| POST | `/cards/:cardId/assignees` | Assign a board member to a card |
| GET | `/cards/:cardId/assignees` | List assignees |
| DELETE | `/cards/:cardId/assignees/:userId` | Unassign (owner only) |

### Comments
| Method | Route | Description |
|---|---|---|
| POST | `/cards/:cardId/comments` | Add a comment |
| GET | `/cards/:cardId/comments` | List comments |
| DELETE | `/comments/:id` | Delete your own comment |

### WebSocket Events
| Event | Direction | Payload |
|---|---|---|
| `joinBoard` | Client → Server | `boardId` |
| `cardUpdated` | Server → Client | Updated card object |

---

## Running Locally

```bash
git clone https://github.com/fahad4046566/taskflow-backend.git
cd taskflow-backend
npm install
```

Create a `.env` file:

```
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret"
JWT_EXPIRES_IN=7d
REDIS_URL="rediss://..."
```

```bash
npx prisma generate
npx prisma migrate dev
npm run start:dev
```

The API will be available at `http://localhost:3000`.

---

## Roadmap

- [ ] Unit and integration tests
- [ ] `STATUS_CHANGED` / `CARD_CREATED` / `CARD_DELETED` activity log events
- [ ] Frontend (Next.js)
- [ ] Rate limiting

---

## Author

**Fahad Bashir** — self-taught full-stack developer, building toward a freelancing career.