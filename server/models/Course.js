import mongoose from "mongoose";

const optionSchema = new mongoose.Schema({
    optionId: { type: String, required: true },
    optionText: { type: String, required: true },
    isCorrect: { type: Boolean, required: true }
}, { _id: false });

const questionSchema = new mongoose.Schema({
    questionId: { type: String, required: true },
    questionText: { type: String, required: true },
    options: [optionSchema],
    isMultipleChoice: { type: Boolean, default: false }
}, { _id: false });

const quizSchema = new mongoose.Schema({
    quizId: { type: String, required: true },
    quizTitle: { type: String, required: true },
    questions: [questionSchema],
    timeLimit: { type: Number, required: true }, // in minutes
    passingScore: { type: Number, required: true }, // percentage
}, { _id: false });  // Remove chapterId from schema as it's implicit

const lectureSchema = new mongoose.Schema({
    lectureId: { type: String, required: true },
    lectureTitle: { type: String, required: true },
    lectureDuration: { type: Number, required: true },
    videoFile: { 
        type: String, 
        required: function() {
            return !this.lectureUrl;
        }
    },
    lectureUrl: { 
        type: String, 
        required: function() {
            return !this.videoFile;
        }
    },
    isPreviewFree: { type: Boolean, default: false },
    lectureOrder: { type: Number, required: true },
    attachments: [
        {
            fileName: { type: String, required: true },
            fileType: { type: String, required: true },
            fileUrl: { type: String, required: true }
        }
    ]
}, { _id: false });

const chapterSchema = new mongoose.Schema({
    chapterId:{type:String, required:true},
    chapterOrder:{type:Number, required:true},
    chapterTitle:{type:String, required:true},
    chapterContent:[lectureSchema],
    quizzes: [quizSchema]
},{_id: false});

const courseSchema = new mongoose.Schema({
    courseTitle:{type:String, required:true},
    courseDescription:{type:String, required:true},
    mainCategory: {type: String, required: true},
    subCategory: {type: String, required: true},
    courseThumbnail:{type:String},
    coursePrice:{type:Number, required:true},
    isPublished:{type:Boolean, default:true},
    discount:{type:Number, required:true, min:0, max:100},
    courseContent:[chapterSchema],
    courseRatings:[
        {userId: {type:String}, rating:{type: Number, min:1, max:5}}
    ],
    educator:{type:String, ref:'User', required:true},
    enrolledStudents:[
        {
            type: String, ref: 'User'
        }
    ],
     status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
},{timestamps:true, minimize:false})

const Course = mongoose.model('Course', courseSchema)

export default Course;