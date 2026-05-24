import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { randomUUID } from 'crypto';
import { env } from './env.js';
import { ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES } from '../constants/allowedMimeTypes.js';
import { ApiError } from '../utils/ApiError.js';

const filesDir = path.join(env.UPLOAD_DIR, 'files');

if (!fs.existsSync(filesDir)) {
  fs.mkdirSync(filesDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, filesDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${randomUUID()}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype) || !ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(ApiError.badRequest('File type not allowed'));
  }
  cb(null, true);
}

export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.UPLOAD_MAX_SIZE_MB * 1024 * 1024,
    files: 1,
  },
});

export function buildPublicFileUrl(filename) {
  return `${env.APP_URL}/uploads/files/${filename}`;
}

export { filesDir };
