
import express from 'express';
import * as commentsControllers from '../controllers/comments.controllers.js';
import { verifyToken, verifyAdmin } from '../middlewares/auth.middlewares.js';

const router = express.Router();

// GET single comment
router.get('/:id', commentsControllers.getCommentById);
router.get('/', commentsControllers.getAllComments);
router.patch('/:id/flag', verifyToken, commentsControllers.flagComment);

export default router;