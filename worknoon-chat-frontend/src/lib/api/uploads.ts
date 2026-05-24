import { api } from './client';

export type UploadedFile = {
  url: string;
  filename: string;
  mimeType: string;
  size: number;
};

export async function uploadFile(file: File): Promise<UploadedFile> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await api.postForm<{ file: UploadedFile }>('/uploads', formData);
  if (!res.data?.file) throw new Error('Upload failed');
  return res.data.file;
}
