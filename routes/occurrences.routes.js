import express from 'express';

import * as occurrencesControllers from '../controllers/occurrences.controllers.js';
import { verifyToken, verifyAdminOrFunc } from '../middlewares/auth.middlewares.js';
import { verifyAdmin } from '../middlewares/auth.middlewares.js';
import { validateOccurrence } from '../middlewares/occurrences.validations.js';
import { validatePagination } from '../middlewares/pagination.middlewares.js';
import * as commentsControllers from '../controllers/comments.controllers.js';

const router = express.Router();

//add protection on protected user routes
router.post('/', verifyToken, validateOccurrence, occurrencesControllers.newOccurrence);
router.get('/', validatePagination, occurrencesControllers.getAllOccurrences);
router.get('/:id', occurrencesControllers.getOccurrenceById);
router.delete('/:id', verifyToken, occurrencesControllers.deleteOccurrence);
router.patch('/:id', verifyToken, occurrencesControllers.updateOccurrence);
router.post('/:id/procedures', verifyToken, verifyAdminOrFunc, occurrencesControllers.addProcedureToOccurrence);

//comments
router.post('/:id/comments', verifyToken, commentsControllers.newComment);

export default router;