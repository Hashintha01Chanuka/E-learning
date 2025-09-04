import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
    userId: { 
        type: String, 
        required: true 
    },
    courseId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Course',
        required: true 
    },
    content: { 
        type: String,
        default: "" 
    }
}, { timestamps: true });

const Note = mongoose.model('Note', noteSchema);

export default Note;
