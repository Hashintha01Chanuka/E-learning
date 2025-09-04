import express from 'express';
import { addCategory, getCategories, updateCategory } from '../controllers/categoryController.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { verifyEducator } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/all', getCategories);
router.post('/add', requireAuth, verifyEducator, addCategory);
router.put('/update/:id', requireAuth, verifyEducator, updateCategory);

export default router;
