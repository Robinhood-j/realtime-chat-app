import express from 'express';
import { getMessages, getPrivateMessages } from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getMessages);
router.get('/private/:userId', protect, getPrivateMessages);

export default router;