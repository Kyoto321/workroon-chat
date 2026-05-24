import mongoose from 'mongoose';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { ApiError } from '../utils/ApiError.js';
import { assertParticipant } from '../utils/conversationAccess.js';
import {
  emitMessageNew,
  emitMessageRead,
  emitMessageUpdated,
  emitMessageDeleted,
} from '../sockets/emitter.js';
import { notifyNewMessage } from './notification.service.js';

const senderSelect = 'displayName email role avatar';

export async function createMessage(conversationId, sender, { content, type, attachments }) {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw ApiError.notFound('Conversation not found');
  }

  assertParticipant(conversation, sender._id);

  const hasAttachments = (attachments?.length ?? 0) > 0;
  const messageType = type ?? (hasAttachments ? 'file' : 'text');
  const messageContent =
    content?.trim() || (hasAttachments ? attachments[0].filename : '');

  const message = await Message.create({
    conversationId,
    senderId: sender._id,
    content: messageContent,
    type: messageType,
    attachments: attachments ?? [],
    readBy: [{ userId: sender._id, readAt: new Date() }],
  });

  conversation.lastMessageAt = message.createdAt;
  conversation.lastMessagePreview =
    messageType === 'file'
      ? `📎 ${attachments[0].filename}`
      : messageContent.slice(0, 200);
  await conversation.save();

  const populated = await Message.findById(message._id).populate('senderId', senderSelect);
  emitMessageNew(conversationId, populated);

  notifyNewMessage({ conversation, message: populated, sender }).catch(() => {});

  return populated;
}

export async function listMessages(conversationId, userId, { page, limit, before }) {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw ApiError.notFound('Conversation not found');
  }

  assertParticipant(conversation, userId);

  const filter = { conversationId };
  if (before) {
    filter.createdAt = { $lt: new Date(before) };
  }

  const skip = (page - 1) * limit;

  const [messages, total] = await Promise.all([
    Message.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('senderId', senderSelect)
      .lean(),
    Message.countDocuments({ conversationId }),
  ]);

  return {
    messages: messages.reverse(),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getMessageById(messageId, userId) {
  const message = await Message.findById(messageId).populate('senderId', senderSelect);

  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  const conversation = await Conversation.findById(message.conversationId);
  assertParticipant(conversation, userId);

  return message;
}

export async function updateMessage(messageId, userId, content) {
  const message = await Message.findById(messageId);

  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  if (message.senderId.toString() !== userId.toString()) {
    throw ApiError.forbidden('You can only edit your own messages');
  }

  if (message.type !== 'text') {
    throw ApiError.badRequest('Only text messages can be edited');
  }

  message.content = content;
  await message.save();

  const populated = await Message.findById(message._id).populate('senderId', senderSelect);
  emitMessageUpdated(message.conversationId.toString(), populated);
  return populated;
}

export async function deleteMessage(messageId, userId) {
  const message = await Message.findById(messageId);

  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  const conversation = await Conversation.findById(message.conversationId);
  assertParticipant(conversation, userId);

  const isSender = message.senderId.toString() === userId.toString();
  if (!isSender) {
    throw ApiError.forbidden('You can only delete your own messages');
  }

  await message.deleteOne();

  const lastMessage = await Message.findOne({ conversationId: conversation._id })
    .sort({ createdAt: -1 })
    .select('content createdAt');

  if (lastMessage) {
    conversation.lastMessageAt = lastMessage.createdAt;
    conversation.lastMessagePreview = lastMessage.content.slice(0, 200);
  } else {
    conversation.lastMessageAt = null;
    conversation.lastMessagePreview = '';
  }

  await conversation.save();

  emitMessageDeleted(message.conversationId.toString(), {
    messageId: message._id,
    conversationId: message.conversationId,
  });

  return { deleted: true };
}

export async function markMessagesRead(conversationId, userId, messageIds) {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw ApiError.notFound('Conversation not found');
  }

  assertParticipant(conversation, userId);

  const filter = {
    conversationId,
    senderId: { $ne: userId },
    'readBy.userId': { $ne: new mongoose.Types.ObjectId(userId) },
  };

  if (messageIds?.length) {
    filter._id = { $in: messageIds };
  }

  const unread = await Message.find(filter);

  const now = new Date();
  const markedIds = [];

  await Promise.all(
    unread.map(async (msg) => {
      msg.readBy.push({ userId, readAt: now });
      await msg.save();
      markedIds.push(msg._id);
    })
  );

  if (markedIds.length > 0) {
    emitMessageRead(conversationId, {
      conversationId,
      readBy: userId,
      readAt: now,
      messageIds: markedIds,
      markedCount: markedIds.length,
    });
  }

  return { markedCount: unread.length, messageIds: markedIds };
}
