import * as conversationService from '../services/conversation.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const create = asyncHandler(async (req, res) => {
  const conversation = await conversationService.createConversation(
    req.user,
    req.validated
  );
  res.status(201).json({ success: true, data: { conversation } });
});

export const list = asyncHandler(async (req, res) => {
  const result = await conversationService.listConversations(
    req.user._id,
    req.validatedQuery
  );
  res.json({ success: true, data: result });
});

export const getOne = asyncHandler(async (req, res) => {
  const result = await conversationService.getConversationById(
    req.params.id,
    req.user._id
  );
  res.json({ success: true, data: result });
});

export const update = asyncHandler(async (req, res) => {
  const conversation = await conversationService.updateConversation(
    req.params.id,
    req.user._id,
    req.validated
  );
  res.json({ success: true, data: { conversation } });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await conversationService.deleteConversation(
    req.params.id,
    req.user._id
  );
  res.json({ success: true, data: result });
});
