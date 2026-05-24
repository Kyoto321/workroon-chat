import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { registerSchema, loginSchema, wpBridgeSchema } from '../validators/auth.validator.js';
import { verifyWpBridge } from '../middleware/verifyWpBridge.js';

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/wp-bridge', verifyWpBridge, validate(wpBridgeSchema), authController.wpBridge);
router.get('/me', authenticate, authController.me);

export default router;
