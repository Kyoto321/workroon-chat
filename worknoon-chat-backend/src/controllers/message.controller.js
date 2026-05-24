import * as messageService from '../services/message.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const create = asyncHandler(async (req, res) => {
  const message = await messageService.createMessage(
    req.params.conversationId,
    req.user,
    req.validated
  );
  res.status(201).json({ success: true, data: { message } });
});

export const list = asyncHandler(async (req, res) => {
  const result = await messageService.listMessages(
    req.params.conversationId,
    req.user._id,
    req.validatedQuery
  );
  res.json({ success: true, data: result });
});

export const getOne = asyncHandler(async (req, res) => {
  const message = await messageService.getMessageById(req.params.id, req.user._id);
  res.json({ success: true, data: { message } });
});

export const update = asyncHandler(async (req, res) => {
  const message = await messageService.updateMessage(
    req.params.id,
    req.user._id,
    req.validated.content
  );
  res.json({ success: true, data: { message } });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await messageService.deleteMessage(req.params.id, req.user._id);
  res.json({ success: true, data: result });
});

export const markRead = asyncHandler(async (req, res) => {
  const result = await messageService.markMessagesRead(
    req.params.conversationId,
    req.user._id,
    req.validated?.messageIds
  );
  res.json({ success: true, data: result });
});
