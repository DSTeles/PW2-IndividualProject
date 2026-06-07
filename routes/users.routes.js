import express from 'express';

import * as userControllers from '../controllers/users.controllers.js';
import { validateUser } from '../middlewares/users.validations.js';
import { verifyToken, verifyAdmin } from '../middlewares/auth.middlewares.js';
import { validatePagination } from '../middlewares/pagination.middlewares.js';

const router = express.Router();

//add protection on protected user routes
router.get('/', verifyToken, verifyAdmin, validatePagination, userControllers.getAllUsers);
// router.get('/', validatePagination, userControllers.getAllUsers);
router.post('/', validateUser, userControllers.createUser);
router.post('/login', userControllers.login);
router.post('/refresh', userControllers.refreshToken);
router.get('/me', verifyToken, userControllers.getCurrentUser);
router.get('/me/comments', verifyToken, userControllers.getMyComments);
router.put('/me', verifyToken, userControllers.updateMyUser);
router.put('/:id', verifyToken, verifyAdmin, userControllers.updateUser);

// comments
router.get('/:id/comments', verifyToken, verifyAdmin, userControllers.getUserComments);

// occurrences
router.get('/me/occurrences', verifyToken, userControllers.getMyOccurrences);
export default router;