import express from 'express';
import petController from '../controllers/petController.js';
import { authMiddleware } from '../Middleware/AuthMiddleware.js';

const router = express.Router();

// All pet routes require authentication
router.use(authMiddleware);

router.post('/create', petController.createPet);
router.get('/user-pets', petController.getUserPets);
router.put('/:petId', petController.updatePet);
router.delete('/:petId', petController.deletePet);

export default router;