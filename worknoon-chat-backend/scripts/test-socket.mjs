/**
 * Quick Socket.IO smoke test (requires server running: npm run dev).
 * Usage: node scripts/test-socket.mjs
 */
import { io } from 'socket.io-client';

const API = process.env.API_URL ?? 'http://localhost:5000';

const SOCKET_EVENTS = {
  CONVERSATION_JOIN: 'conversation:join',
  MESSAGE_SEND: 'message:send',
};

async function login(email) {
  const res = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'password123' }),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message);
  return json.data.token;
}

function connect(token) {
  return io(API, {
    auth: { token },
    transports: ['websocket'],
  });
}

const customerToken = await login('customer@demo.com');
const agentToken = await login('agent@demo.com');

const customer = connect(customerToken);
const agent = connect(agentToken);

customer.on('connect', async () => {
  console.log('Customer connected:', customer.id);

  const contacts = await fetch(`${API}/api/users/contacts`, {
    headers: { Authorization: `Bearer ${customerToken}` },
  }).then((r) => r.json());

  const agentUser = contacts.data.users.find((u) => u.role === 'agent');

  const convRes = await fetch(`${API}/api/conversations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${customerToken}`,
    },
    body: JSON.stringify({ participantId: agentUser._id, subject: 'Socket test' }),
  }).then((r) => r.json());

  const conversationId = convRes.data.conversation._id;
  console.log('Conversation:', conversationId);

  customer.emit(
    SOCKET_EVENTS.CONVERSATION_JOIN,
    { conversationId },
    (ack) => console.log('Customer joined:', ack)
  );

  agent.on('connect', () => {
    agent.emit(
      SOCKET_EVENTS.CONVERSATION_JOIN,
      { conversationId },
      (ack) => console.log('Agent joined:', ack)
    );

    agent.on('message:new', (payload) => {
      console.log('Agent received message:new:', payload.message?.content);
      process.exit(0);
    });

    setTimeout(() => {
      customer.emit(
        SOCKET_EVENTS.MESSAGE_SEND,
        { conversationId, content: 'Hello via Socket.IO!' },
        (ack) => console.log('Send ack:', ack?.success ? 'ok' : ack)
      );
    }, 500);
  });
});

setTimeout(() => {
  console.error('Test timed out');
  process.exit(1);
}, 10000);
