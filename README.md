# Worknoon Chat Assessment

This repository contains a full-stack chat assessment with three connected projects:

- `worknoon-chat-backend/` — Node.js + Express + Mongoose + Socket.IO backend API
- `worknoon-chat-frontend/` — Next.js React agent dashboard and chat UI
- `worknoon-chat-wordpress/worknoon-chat/` — WordPress plugin for chat widget integration

## What it does

The system supports:

- WordPress site embedding with a REST bridge and guest login
- Backend conversation and message API
- Real-time updates using Socket.IO
- Agent dashboard with conversation inbox, message replies, and notifications

## Project structure

- `worknoon-chat-backend/` — backend source, config, routes, services, sockets
- `worknoon-chat-frontend/` — frontend application, auth, chat UI, socket client
- `worknoon-chat-wordpress/worknoon-chat/` — WordPress plugin assets, REST proxy, widget

## Setup

### Backend

1. Open a terminal in `worknoon-chat-backend`
2. Copy the example environment file:
   ```powershell
   copy .env.example .env
   ```
3. Install dependencies:
   ```powershell
   npm install
   ```
4. Start the backend:
   ```powershell
   npm run dev
   ```

### Frontend

1. Open a terminal in `worknoon-chat-frontend`
2. Copy the example environment file:
   ```powershell
   copy .env.example .env.local
   ```
3. Install dependencies:
   ```powershell
   npm install
   ```
4. Start the frontend:
   ```powershell
   npm run dev
   ```

### WordPress plugin

1. Install the plugin from `worknoon-chat-wordpress/worknoon-chat/`
2. Activate it in your local WordPress site
3. Configure the backend API URL and bridge secret in the plugin settings
4. Add the widget via shortcode or automatic load if enabled

## Demo users and testing

The backend includes seeded demo accounts for local testing.

- `agent@demo.com` / `password123`
- `designer@demo.com` / `password123`
- `merchant@demo.com` / `password123`
- `customer@demo.com` / `password123`
- `admin@demo.com` / `password123`

Run the seed script in `worknoon-chat-backend` if needed:

```powershell
cd worknoon-chat-backend
node scripts/seed-users.js
```

## How to verify

- Open the WordPress site and use the chat widget to send a message
- Confirm the backend receives the request and creates the conversation
- Open the frontend dashboard and log in as `agent@demo.com`
- Verify the agent sees the incoming conversation and can reply in real time

## Notes

- The WordPress plugin uses a REST endpoint and bridge secret for secure backend bridging
- The frontend uses Socket.IO for live message updates and presence
- The backend normalizes API URLs so both `http://localhost:5000` and `http://localhost:5000/api` work

## Architecture reference

For more detail on design, models, and socket contracts, see [ARCHITECTURE.md](./ARCHITECTURE.md).

## Submission guidance

- Keep each subproject in its own git repository if submitting separately
- Use clear commit messages for backend, frontend, and WordPress changes
- Include any setup notes or environment values in your final submission
