import { Conversation } from '../models/Conversation.js';
import { SOCKET_EVENTS, conversationRoom, userRoom } from '../constants/socketEvents.js';
import { assertParticipant } from '../utils/conversationAccess.js';
import { ApiError } from '../utils/ApiError.js';
import * as messageService from '../services/message.service.js';
import * as presenceManager from './presence.manager.js';
import * as typingManager from './typing.manager.js';
import {
  conversationJoinSchema,
  messageSendSchema,
  messageReadSchema,
  typingSchema,
  parseSocketPayload,
} from './validators/socket.validator.js';
import { socketSuccess, socketError } from './utils/socketAck.js';
import { logger } from '../utils/logger.js';

export function registerSocketHandlers(io) {
  io.on('connection', async (socket) => {
    const user = socket.data.user;

    socket.join(userRoom(user._id));
    await presenceManager.handleConnect(user, socket.id);

    logger.info({ userId: user._id, socketId: socket.id }, 'Socket connected');

    socket.on(SOCKET_EVENTS.CONVERSATION_JOIN, async (payload, ack) => {
      try {
        const { conversationId } = parseSocketPayload(conversationJoinSchema, payload);
        const conversation = await Conversation.findById(conversationId);

        if (!conversation) {
          throw ApiError.notFound('Conversation not found');
        }

        assertParticipant(conversation, user._id);

        const room = conversationRoom(conversationId);
        await socket.join(room);

        if (!socket.data.joinedConversations) {
          socket.data.joinedConversations = new Set();
        }
        socket.data.joinedConversations.add(conversationId);

        socketSuccess(ack, { conversationId, room });
      } catch (err) {
        socketError(ack, err);
      }
    });

    socket.on(SOCKET_EVENTS.CONVERSATION_LEAVE, async (payload, ack) => {
      try {
        const { conversationId } = parseSocketPayload(conversationJoinSchema, payload);
        const room = conversationRoom(conversationId);
        await socket.leave(room);
        socket.data.joinedConversations?.delete(conversationId);
        typingManager.stopTyping(conversationId, user._id);
        socketSuccess(ack, { conversationId });
      } catch (err) {
        socketError(ack, err);
      }
    });

    socket.on(SOCKET_EVENTS.MESSAGE_SEND, async (payload, ack) => {
      try {
        const data = parseSocketPayload(messageSendSchema, payload);
        const message = await messageService.createMessage(data.conversationId, user, {
          content: data.content,
          type: data.type,
          attachments: data.attachments,
        });
        socketSuccess(ack, { message });
      } catch (err) {
        socketError(ack, err);
      }
    });

    socket.on(SOCKET_EVENTS.MESSAGE_READ, async (payload, ack) => {
      try {
        const data = parseSocketPayload(messageReadSchema, payload);
        const result = await messageService.markMessagesRead(
          data.conversationId,
          user._id,
          data.messageIds
        );
        socketSuccess(ack, result);
      } catch (err) {
        socketError(ack, err);
      }
    });

    socket.on(SOCKET_EVENTS.TYPING_START, (payload) => {
      try {
        const { conversationId } = parseSocketPayload(typingSchema, payload);
        if (!socket.data.joinedConversations?.has(conversationId)) return;
        typingManager.startTyping(conversationId, user);
      } catch {
        /* ignore invalid typing payloads */
      }
    });

    socket.on(SOCKET_EVENTS.TYPING_STOP, (payload) => {
      try {
        const { conversationId } = parseSocketPayload(typingSchema, payload);
        typingManager.stopTyping(conversationId, user._id);
      } catch {
        /* ignore */
      }
    });

    socket.on(SOCKET_EVENTS.PRESENCE_HEARTBEAT, async (_payload, ack) => {
      try {
        await presenceManager.refreshHeartbeat(user);
        socketSuccess(ack, { lastSeen: user.lastSeen });
      } catch (err) {
        socketError(ack, err);
      }
    });

    socket.on('disconnect', async (reason) => {
      if (socket.data.joinedConversations) {
        for (const conversationId of socket.data.joinedConversations) {
          typingManager.stopTyping(conversationId, user._id);
        }
      }
      await presenceManager.handleDisconnect(user, socket.id);
      logger.info({ userId: user._id, reason }, 'Socket disconnected');
    });
  });
}
