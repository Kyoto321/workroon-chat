import { mapUploadedFile } from '../services/upload.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

export const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('No file uploaded');
  }

  res.status(201).json({
    success: true,
    data: { file: mapUploadedFile(req.file) },
  });
});
