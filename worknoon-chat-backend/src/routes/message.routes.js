import { Router } from 'express';
import * as messageController from '../controllers/message.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';

const updateMessageSchema = z.object({
  content: z.string().min(1).max(10000),
});

const router = Router();

router.use(authenticate);

router.get('/:id', messageController.getOne);
router.patch('/:id', validate(updateMessageSchema), messageController.update);
router.delete('/:id', messageController.remove);

export default router;
