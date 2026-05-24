import mongoose from 'mongoose';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import {
  assertParticipant,
  buildConversationPayload,
} from '../utils/conversationAccess.js';

const participantSelect = 'displayName email role avatar isOnline lastSeen';

export async function createConversation(initiator, { participantId, subject }) {
  if (participantId === initiator._id.toString()) {
    throw ApiError.badRequest('Cannot create a conversation with yourself');
  }

  const target = await User.findById(participantId);
  if (!target || !target.isActive) {
    throw ApiError.notFound('Participant not found');
  }

  const existing = await Conversation.findOne({
    participants: { $all: [initiator._id, target._id], $size: 2 },
    isArchived: false,
  });

  if (existing) {
    return populateConversation(existing);
  }

  const payload = buildConversationPayload(initiator, target, subject);
  const conversation = await Conversation.create(payload);

  return populateConversation(conversation);
}

export async function listConversations(userId, { page, limit, archived }) {
  const filter = {
    participants: userId,
    ...(archived !== undefined && { isArchived: archived }),
  };

  const skip = (page - 1) * limit;

  const [conversations, total] = await Promise.all([
    Conversation.find(filter)
      .sort({ lastMessageAt: -1, updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('participants', participantSelect)
      .populate('createdBy', participantSelect)
      .lean(),
    Conversation.countDocuments(filter),
  ]);

  const enriched = await Promise.all(
    conversations.map(async (conv) => ({
      ...conv,
      unreadCount: await getUnreadCount(conv._id, userId),
    }))
  );

  return {
    conversations: enriched,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getConversationById(conversationId, userId) {
  const conversation = await Conversation.findById(conversationId)
    .populate('participants', participantSelect)
    .populate('createdBy', participantSelect);

  if (!conversation) {
    throw ApiError.notFound('Conversation not found');
  }

  assertParticipant(conversation, userId);

  const unreadCount = await getUnreadCount(conversationId, userId);

  return { conversation, unreadCount };
}

export async function updateConversation(conversationId, userId, updates) {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw ApiError.notFound('Conversation not found');
  }

  assertParticipant(conversation, userId);

  if (updates.subject !== undefined) conversation.subject = updates.subject;
  if (updates.isArchived !== undefined) conversation.isArchived = updates.isArchived;

  await conversation.save();

  return populateConversation(conversation);
}

export async function deleteConversation(conversationId, userId) {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw ApiError.notFound('Conversation not found');
  }

  assertParticipant(conversation, userId);

  await Message.deleteMany({ conversationId });
  await conversation.deleteOne();

  return { deleted: true };
}

export async function getUnreadCount(conversationId, userId) {
  return Message.countDocuments({
    conversationId,
    senderId: { $ne: userId },
    'readBy.userId': { $ne: new mongoose.Types.ObjectId(userId) },
  });
}

async function populateConversation(conversation) {
  return Conversation.findById(conversation._id)
    .populate('participants', participantSelect)
    .populate('createdBy', participantSelect);
}
