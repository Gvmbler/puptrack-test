import express from 'express';
import authController from '../controllers/authController.js';
import { googleRegisterOrLogin } from '../Middleware/AuthMiddleware.js';

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/google-auth', googleRegisterOrLogin);

export default router;