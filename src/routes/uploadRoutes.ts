import express from 'express';
import { upload } from '../Middleware/UploadMiddleware.js';
import { uploadToBlob } from '../Utils/uploadToBlob.js';
import { authMiddleware } from '../Middleware/AuthMiddleware.js';

const router = express.Router();

interface AuthenticatedRequest extends express.Request {
  user?: { email: string };
}

const handleUpload = async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No se proporcionó ningún archivo.' });
      return;
    }

    const userEmail = req.user?.email;
    if (!userEmail) {
      res.status(401).json({ error: 'Usuario no autenticado' });
      return;
    }

    const { buffer, originalname, mimetype } = req.file;
    
    console.log('Uploading file:', originalname, 'Type:', mimetype, 'Size:', buffer.length);
    
    const url = await uploadToBlob(buffer, originalname, mimetype);
    
    console.log('File uploaded successfully to:', url);

    res.json({ 
      message: 'Archivo subido con éxito', 
      url: url 
    });
  } catch (err: any) {
    console.error('Upload error:', err);
    res.status(500).json({ 
      error: 'Error interno al subir el archivo.',
      details: err.message 
    });
  }
};

// Apply authentication middleware to upload route
router.post('/upload', authMiddleware, upload.single('image'), handleUpload);

export default router;