# worknoon-chat-wordpress

WordPress plugin — floating chat widget, REST/AJAX bridge to Worknoon Node API, WooCommerce support.

## Requirements

- WordPress 6.0+
- PHP 8.0+
- Worknoon Chat backend running
- WooCommerce (optional, for product context & order sync)

## Installation

1. Copy `worknoon-chat/` to `wp-content/plugins/worknoon-chat/`
2. Activate **Worknoon Chat**
3. **Settings → Worknoon Chat**:
   - API URL: `http://localhost:5000/api`
   - Socket URL: `http://localhost:5000`
   - Bridge Secret: same as `WP_BRIDGE_SECRET` in backend `.env` (min 16 chars)
   - Default agent email: `agent@demo.com` (seed user)

## Backend `.env` (required for bridge)

```env
WP_BRIDGE_SECRET=your-wp-bridge-secret-min-16-chars
APP_URL=http://localhost:5000
```

Restart the Node server after adding `WP_BRIDGE_SECRET`.

## Features (Phase 8)

| Feature | Description |
|---------|-------------|
| Floating widget | Bottom-right launcher + chat panel |
| Shortcode | `[worknoon_chat]` inline embed |
| CPT | `chat_session` linked to API conversation IDs |
| AJAX | Bridge, conversations, messages, send |
| Socket.IO | Real-time message delivery in widget |
| WP user bridge | Logged-in users auto-mapped to `customer` role |
| Guest chat | Name + email form for visitors |
| WooCommerce | Product page subject context; order-completed sync |
| REST | `GET /wp-json/worknoon-chat/v1/health` |

## WooCommerce

When enabled:

- On product pages, new chats use subject **"Question about {Product Name}"**
- On order completed, creates/links a chat session + system message to agent

## Testing

1. Seed backend: `npm run seed` in backend repo
2. Configure plugin settings with matching bridge secret
3. Visit WP storefront — open chat widget
4. As guest: enter name/email → chat with default agent
5. As logged-in WP user: auto-bridge on open

## Implementation status

- [x] Phase 1 — Plugin scaffold
- [x] Phase 8 — Full API bridge, widget UI, WooCommerce, Socket.IO

## Challenges & notes

_(Document as you build.)_
