import { emitTypingUpdate } from './emitter.js';

/** @type {Map<string, Map<string, NodeJS.Timeout>>} conversationId → userId → timeout */
const typingState = new Map();

export function startTyping(conversationId, user) {
  const convKey = conversationId.toString();
  const userId = user._id.toString();

  if (!typingState.has(convKey)) {
    typingState.set(convKey, new Map());
  }

  const convTyping = typingState.get(convKey);
  if (convTyping.has(userId)) {
    clearTimeout(convTyping.get(userId));
  }

  emitTypingUpdate(conversationId, {
    conversationId: convKey,
    userId,
    displayName: user.displayName,
    isTyping: true,
  });

  const timeout = setTimeout(() => {
    stopTyping(conversationId, userId);
  }, 3000);

  convTyping.set(userId, timeout);
}

export function stopTyping(conversationId, userId) {
  const convKey = conversationId.toString();
  const uid = userId.toString();
  const convTyping = typingState.get(convKey);

  if (!convTyping?.has(uid)) return;

  clearTimeout(convTyping.get(uid));
  convTyping.delete(uid);

  if (convTyping.size === 0) {
    typingState.delete(convKey);
  }

  emitTypingUpdate(conversationId, {
    conversationId: convKey,
    userId: uid,
    isTyping: false,
  });
}

export function clearConversationTyping(conversationId) {
  typingState.delete(conversationId.toString());
}
