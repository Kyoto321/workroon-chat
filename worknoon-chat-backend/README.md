# worknoon-chat-backend

Real-time chat API for the Worknoon eCommerce assessment — Node.js, Express, MongoDB, Socket.IO.

## Tech stack

- Node.js 20+
- Express 4
- MongoDB + Mongoose
- Socket.IO (Phases 4–5)
- JWT auth (Phase 3)
- Pino logging, Zod validation, Helmet, rate limiting

## Prerequisites

- Node.js >= 20
- MongoDB 6+ (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))

**MongoDB not running?** The server exits until `MONGODB_URI` is reachable. Options:

1. Install [MongoDB Community](https://www.mongodb.com/try/download/community) and start the service
2. Create a free Atlas cluster and set `MONGODB_URI=mongodb+srv://...` in `.env`

If you are using Atlas and see `querySrv ECONNREFUSED`, then the backend cannot resolve the Atlas SRV record. Check:

- your internet / DNS settings
- that Atlas Network Access includes your current IP
- that your cluster name is correct in the URI
- that outbound access to Atlas ports is allowed (27017/27016, TLS)

If Atlas connects but the server times out, the cluster may be blocked by your network. In that case, use local MongoDB for development.

For local development, use `.env.example` and set:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/worknoon_chat
MONGODB_FALLBACK_LOCAL=true
MONGODB_LOCAL_URI=mongodb://127.0.0.1:27017/worknoon_chat
```

Then start MongoDB locally before running the app.

> Tip: if your laptop cannot reach Atlas, the backend now tries local MongoDB automatically when `MONGODB_FALLBACK_LOCAL=true`.

## Setup

```bash
cd worknoon-chat-backend
cp .env.example .env
# Edit .env — set MONGODB_URI at minimum
npm install
npm run dev
```

Verify: `GET http://localhost:5000/api/health`

## Project structure

```
src/
├── config/       # env, database
├── constants/    # roles, permissions
├── controllers/  # HTTP handlers (Phase 2+)
├── middleware/   # auth, RBAC, errors
├── models/       # Mongoose schemas (Phase 2+)
├── routes/       # Express routers
├── services/     # business logic
├── sockets/      # Socket.IO (Phase 4+)
├── utils/        # logger, errors, helpers
├── validators/   # Zod schemas
├── app.js
└── server.js
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server with watch |
| `npm start` | Production start |

## API reference (Phase 2)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register (no admin self-signup) |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | JWT | Current user |
| GET | `/api/users/contacts` | JWT | Users you can message |
| GET | `/api/conversations` | JWT | List inbox (with unread counts) |
| POST | `/api/conversations` | JWT | Start conversation `{ participantId, subject? }` |
| GET | `/api/conversations/:id` | JWT | Conversation detail |
| PATCH | `/api/conversations/:id` | JWT | Update subject / archive |
| DELETE | `/api/conversations/:id` | JWT | Delete conversation + messages |
| GET | `/api/conversations/:id/messages` | JWT | List messages |
| POST | `/api/conversations/:id/messages` | JWT | Send message |
| POST | `/api/conversations/:id/messages/read` | JWT | Mark unread as read |
| GET/PATCH/DELETE | `/api/messages/:id` | JWT | Single message ops |

All protected routes: `Authorization: Bearer <token>`

### Quick test

```bash
npm run seed
# Login as customer
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"customer@demo.com\",\"password\":\"password123\"}"
```

## Socket.IO (Phase 4)

Connect with JWT: `auth: { token: '<jwt>' }`

| Client → Server | Payload |
|-----------------|---------|
| `conversation:join` | `{ conversationId }` |
| `conversation:leave` | `{ conversationId }` |
| `message:send` | `{ conversationId, content, type? }` |
| `message:read` | `{ conversationId, messageIds? }` |
| `typing:start` / `typing:stop` | `{ conversationId }` |
| `presence:heartbeat` | — |

| Server → Client | Payload |
|-----------------|---------|
| `message:new` | `{ message }` |
| `message:read` | `{ conversationId, readBy, messageIds, ... }` |
| `typing:update` | `{ conversationId, userId, isTyping }` |
| `presence:update` | `{ userId, isOnline, lastSeen }` |

Rooms: `conversation:<id>`, `user:<id>`

```bash
npm install socket.io-client --no-save
node scripts/test-socket.mjs
```

REST message creates also emit `message:new` to the conversation room.

## Uploads & notifications (Phase 5)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/uploads` | Multipart `file` field (images, PDF) |
| GET | `/api/notifications` | List notifications + unread count |
| PATCH | `/api/notifications/:id/read` | Mark one read |
| PATCH | `/api/notifications/read-all` | Mark all read |

Set `APP_URL` for public file URLs. Optional email: `NOTIFY_EMAIL_ENABLED=true` + SMTP vars.

## WordPress bridge (Phase 8)

| Method | Endpoint | Headers |
|--------|----------|---------|
| POST | `/api/auth/wp-bridge` | `X-WP-Bridge-Secret: <WP_BRIDGE_SECRET>` |

Body: `{ "email", "displayName", "wpUserId?", "role": "customer" }` — creates or returns JWT for WP users.

## Implementation status

- [x] Phase 1 — Architecture, Express bootstrap, health check, DB connection
- [x] Phase 2 — Models, JWT auth, conversation/message CRUD, read/unread
- [x] Phase 4 — Socket.IO (JWT auth, rooms, typing, presence, real-time messages)
- [x] Phase 5 — File uploads, in-app + email notifications
- [ ] Phase 3 — RBAC hardening, refresh tokens, admin APIs

## Challenges & notes

_(Document challenges as you implement.)_

## Author

Worknoon assessment submission.
