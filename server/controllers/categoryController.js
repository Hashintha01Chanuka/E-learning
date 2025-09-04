import { Category } from '../models/Category.js';

// Simple slug generator function as fallback
const createSlug = (str) => {
    return str
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
};

export const addCategory = async (req, res) => {
    try {
        const { name, subcategories } = req.body;
        
        const category = await Category.create({
            name,
            slug: createSlug(name),
            subcategories: subcategories.map(sub => ({
                name: sub,
                slug: createSlug(sub)
            }))
        });

        res.json({ success: true, category });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getCategories = async (req, res) => {
    try {
        const categories = await Category.find({});
        res.json({ success: true, categories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, subcategories } = req.body;

        const category = await Category.findByIdAndUpdate(id, {
            name,
            slug: createSlug(name),
            subcategories: subcategories.map(sub => ({
                name: sub,
                slug: createSlug(sub)
            }))
        }, { new: true });

        res.json({ success: true, category });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
