import path from 'path';
import { buildPublicFileUrl } from '../config/upload.js';

export function mapUploadedFile(file) {
  const filename = path.basename(file.filename);
  return {
    url: buildPublicFileUrl(filename),
    filename: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
  };
}
