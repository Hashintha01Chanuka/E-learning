import Note from "../models/Note.js";
import mongoose from 'mongoose';

export const saveNote = async (req, res) => {
    try {
        const { courseId, content } = req.body;
        const userId = req.auth.userId;

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid course ID format'
            });
        }

        let note = await Note.findOne({ 
            userId, 
            courseId: new mongoose.Types.ObjectId(courseId) 
        });
        
        if (note) {
            note.content = content;
            await note.save();
        } else {
            note = await Note.create({
                userId,
                courseId: new mongoose.Types.ObjectId(courseId),
                content
            });
        }

        res.json({ success: true, message: 'Note saved successfully', note });
    } catch (error) {
        console.error('Save note error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getNote = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.auth.userId;

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid course ID format'
            });
        }

        const note = await Note.findOne({ 
            userId, 
            courseId: new mongoose.Types.ObjectId(courseId) 
        });

        res.json({ 
            success: true, 
            note: note || { content: '', courseId, userId } 
        });
    } catch (error) {
        console.error('Get note error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};
