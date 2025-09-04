import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    _id: { type: String, required: true },
    email: { type: String, required: true },
    name: { type: String, required: true },
    imageUrl: { type: String },
    enrolledCourses: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course'
    }],
    isEducator: { type: Boolean, default: false },
    emailSender: { type: String }, // Educator's Gmail address
    emailPassword: { type: String }, // App Password (store securely)
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

export default User;