# worknoon-chat-frontend

Next.js 14 + Tailwind CSS client for the Worknoon real-time chat assessment.

## Tech stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS (dark mode via class)
- Zustand (state, Phase 6+)
- Socket.IO client (Phase 7)

## Setup

```bash
cd worknoon-chat-frontend
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project structure

```
src/
├── app/              # Routes (login, inbox, chat, profile, admin)
├── components/       # UI + providers
├── lib/
│   ├── api/          # REST client
│   └── socket/       # Socket.IO singleton
├── stores/           # Zustand (Phase 6+)
└── types/
```

## Implementation status

- [x] Phase 1 — Next.js scaffold, theme provider, landing page
- [x] Phase 6 — Auth, inbox, chat UI, Zustand, Socket.IO integration
- [x] Phase 5 — File attachments, in-app notification bell
- [ ] Phase 7 — Offline mode, push notifications

## Challenges & notes

_(Document as you build.)_
