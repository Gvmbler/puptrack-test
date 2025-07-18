import { put } from '@vercel/blob';
import path from 'path';

export const uploadToBlob = async (fileBuffer: Buffer, originalName: string, mimeType: string): Promise<string> => {
  try {
    // Get the token from environment variables
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    
    if (!token) {
      console.error('BLOB_READ_WRITE_TOKEN not found in environment variables');
      console.error('Available env vars:', Object.keys(process.env).filter(key => key.includes('BLOB')));
      throw new Error('Vercel Blob token not configured');
    }

    const ext = path.extname(originalName);
    const blobName = `pets/${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;

    console.log('Uploading to blob with token:', token.substring(0, 10) + '...');

    const blob = await put(blobName, fileBuffer, {
      access: 'public',
      contentType: mimeType,
      token: token, // Explicitly pass the token
    });

    console.log('Blob upload successful:', blob.url);
    return blob.url;
  } catch (error) {
    console.error('Error uploading to blob:', error);
    throw new Error('Failed to upload image to blob storage');
  }
};