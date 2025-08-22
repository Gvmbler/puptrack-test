
import express from 'express';
import reportController from '../controllers/reportController.js';
import { authMiddleware } from '../Middleware/AuthMiddleware.js';

const router = express.Router();

// All report routes require authentication
router.use(authMiddleware);

// Report CRUD operations
router.post('/', reportController.createReport);
router.get('/', reportController.getAllReports);
router.get('/user', reportController.getUserReports);
router.get('/missing/user', reportController.getUserMissingReports);
router.get('/sighted/user', reportController.getUserSightedReports);
router.get('/user/:username', reportController.getUserReportsByUsername);
router.get('/:reportId', reportController.getReport);
router.put('/:reportId', reportController.updateReport);
router.delete('/:reportId', reportController.deleteReport);
router.put('/:reportId/returned', reportController.markPetAsReturned);

// Comment operations
router.post('/:reportId/comments', reportController.addComment);
router.get('/:reportId/comments', reportController.getComments);
router.put('/comments/:commentId/pin', reportController.pinComment);

export default router;
