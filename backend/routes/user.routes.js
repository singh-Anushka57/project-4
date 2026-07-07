import express from 'express';
import { getSavedArticles, saveArticle } from '../controllers/user.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = express.Router();

// Both endpoints are protected by authentication middleware
router.get('/saved', authMiddleware, getSavedArticles);
router.post('/saved', authMiddleware, saveArticle);

export default router;
