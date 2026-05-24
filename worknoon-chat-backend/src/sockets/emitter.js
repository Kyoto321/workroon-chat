import { SOCKET_EVENTS, conversationRoom, userRoom } from '../constants/socketEvents.js';

let io = null;

export function setIO(socketServer) {
  io = socketServer;
}

export function getIO() {
  return io;
}

export function emitToConversation(conversationId, event, payload) {
  io?.to(conversationRoom(conversationId)).emit(event, payload);
}

export function emitToUser(userId, event, payload) {
  io?.to(userRoom(userId)).emit(event, payload);
}

export function emitMessageNew(conversationId, message) {
  emitToConversation(conversationId, SOCKET_EVENTS.MESSAGE_NEW, { message });
}

export function emitMessageRead(conversationId, payload) {
  emitToConversation(conversationId, SOCKET_EVENTS.MESSAGE_READ_SYNC, payload);
}

export function emitMessageUpdated(conversationId, message) {
  emitToConversation(conversationId, SOCKET_EVENTS.MESSAGE_UPDATED, { message });
}

export function emitMessageDeleted(conversationId, payload) {
  emitToConversation(conversationId, SOCKET_EVENTS.MESSAGE_DELETED, payload);
}

export function emitConversationUpdated(conversationId, conversation) {
  emitToConversation(conversationId, SOCKET_EVENTS.CONVERSATION_UPDATED, { conversation });
}

export function emitPresenceUpdate(user, isOnline) {
  const payload = {
    userId: user._id.toString(),
    isOnline,
    lastSeen: user.lastSeen,
    displayName: user.displayName,
  };
  io?.emit(SOCKET_EVENTS.PRESENCE_UPDATE, payload);
}

export function emitTypingUpdate(conversationId, payload) {
  emitToConversation(conversationId, SOCKET_EVENTS.TYPING_UPDATE, payload);
}

export function emitNotificationNew(userId, notification) {
  emitToUser(userId, SOCKET_EVENTS.NOTIFICATION_NEW, { notification });
}
