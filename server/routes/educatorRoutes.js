import express from 'express';
import { addCourse, getEducatorCourses, educatorDashboardData, getEnrolledstudentsData, updateRoleToEducator, updateCourse, uploadLecture, deleteCourse, uploadLectureAttachment } from '../controllers/educatorController.js';
import { verifyEducator } from '../middlewares/authMiddleware.js';
import { imageUpload, videoUpload, attachmentUpload } from '../configs/multer.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import User from '../models/User.js';

const router = express.Router();

router.get('/update-role', updateRoleToEducator);

router.put('/update-email-config', requireAuth, async (req, res) => {
  const { emailSender, emailPassword } = req.body;
  await User.findByIdAndUpdate(req.auth.userId, { emailSender, emailPassword });
  res.json({ message: "Gmail credentials saved" });
});

// Protected educator routes
router.use(verifyEducator);
router.get('/dashboard', educatorDashboardData);
router.get('/courses', getEducatorCourses);
router.get('/enrolled-students', getEnrolledstudentsData);

router.post(
  '/add-course',
  requireAuth,
  imageUpload.single('image'),
  addCourse
);
router.put(
  '/update-course/:courseId',
  requireAuth, 
  imageUpload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'video', maxCount: 1 }
  ]),
  updateCourse
);

router.post(
  '/upload-lecture',
  requireAuth,
  videoUpload.single('video'),
  uploadLecture
);

router.post(
  '/upload-attachment',
  requireAuth,
  attachmentUpload.single('attachment'),
  uploadLectureAttachment
);

// Add delete route
router.delete('/delete-course/:courseId', verifyEducator, deleteCourse);

export default router;