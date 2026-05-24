import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { uploadMiddleware } from '../config/upload.js';
import * as uploadController from '../controllers/upload.controller.js';
import { ApiError } from '../utils/ApiError.js';

const router = Router();

router.use(authenticate);

router.post('/', (req, res, next) => {
  uploadMiddleware.single('file')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(ApiError.badRequest('File exceeds maximum size'));
      }
      return next(err.isOperational ? err : ApiError.badRequest(err.message));
    }
    next();
  });
}, uploadController.uploadFile);

export default router;
