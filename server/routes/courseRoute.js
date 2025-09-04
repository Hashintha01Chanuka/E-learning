import express from 'express'
import { getAllCourse, getCourseId, getCategories, getPopularCourses } from '../controllers/courseController.js'


const courseRouter = express.Router()

courseRouter.get('/all', getAllCourse)
courseRouter.get('/categories', getCategories) // Add this new route
courseRouter.get('/popular', getPopularCourses)
courseRouter.get('/:id', getCourseId)

export default courseRouter;