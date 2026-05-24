import { CONVERSATION_PERMISSIONS } from '../constants/roles.js';
import { resolveConversationType } from '../constants/conversationTypes.js';
import { ApiError } from './ApiError.js';

export function canInitiateConversation(initiatorRole, targetRole) {
  const allowed = CONVERSATION_PERMISSIONS[initiatorRole] ?? [];
  return allowed.includes(targetRole);
}

export function assertCanInitiate(initiator, target) {
  if (!canInitiateConversation(initiator.role, target.role)) {
    throw ApiError.forbidden(
      `Role "${initiator.role}" cannot start a conversation with "${target.role}"`
    );
  }
}

export function assertParticipant(conversation, userId) {
  if (!conversation.hasParticipant(userId)) {
    throw ApiError.forbidden('You are not a participant in this conversation');
  }
}

export function buildConversationPayload(initiator, target, subject = '') {
  assertCanInitiate(initiator, target);

  return {
    participants: [initiator._id, target._id],
    type: resolveConversationType(initiator.role, target.role),
    subject,
    createdBy: initiator._id,
    lastMessageAt: null,
  };
}
