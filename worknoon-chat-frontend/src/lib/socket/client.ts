import { io, Socket } from 'socket.io-client';
import { SOCKET_EVENTS } from './events';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:5000';

let socket: Socket | null = null;

export function connectSocket(token: string): Socket {
  if (socket) {
    socket.auth = { token };
    if (!socket.connected) socket.connect();
    return socket;
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    autoConnect: true,
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
  });

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function joinConversation(conversationId: string): Promise<{ success: boolean }> {
  return new Promise((resolve, reject) => {
    if (!socket?.connected) {
      reject(new Error('Socket not connected'));
      return;
    }

    socket.emit(
      SOCKET_EVENTS.CONVERSATION_JOIN,
      { conversationId },
      (ack: { success: boolean; message?: string }) => {
        if (ack?.success) resolve(ack);
        else reject(new Error(ack?.message ?? 'Failed to join conversation'));
      }
    );
  });
}

export function leaveConversation(conversationId: string) {
  socket?.emit(SOCKET_EVENTS.CONVERSATION_LEAVE, { conversationId });
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}

export { SOCKET_EVENTS };
