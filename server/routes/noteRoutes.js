import express from 'express';
import { saveNote, getNote } from '../controllers/noteController.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { validateObjectId } from '../middlewares/validateObjectId.js';

const router = express.Router();

// Place validateObjectId after requireAuth
router.post('/save', requireAuth, validateObjectId, saveNote);
router.get('/:courseId', requireAuth, validateObjectId, getNote);

export default router;
