import { Router } from 'express';
import * as conversationController from '../controllers/conversation.controller.js';
import * as messageController from '../controllers/message.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import {
  createConversationSchema,
  updateConversationSchema,
  listConversationsSchema,
} from '../validators/conversation.validator.js';
import {
  createMessageSchema,
  listMessagesSchema,
  markReadSchema,
} from '../validators/message.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', validate(listConversationsSchema, 'query'), conversationController.list);
router.post('/', validate(createConversationSchema), conversationController.create);
router.get('/:id', conversationController.getOne);
router.patch('/:id', validate(updateConversationSchema), conversationController.update);
router.delete('/:id', conversationController.remove);

router.get(
  '/:conversationId/messages',
  validate(listMessagesSchema, 'query'),
  messageController.list
);
router.post(
  '/:conversationId/messages',
  validate(createMessageSchema),
  messageController.create
);
router.post(
  '/:conversationId/messages/read',
  validate(markReadSchema),
  messageController.markRead
);

export default router;
