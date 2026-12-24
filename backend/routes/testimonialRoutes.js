import express from 'express';
import requireAdminKey from '../middleware/requireAdminKey.js';
import {
    getTestimonials,
    getTestimonialById,
    createTestimonial,
    updateTestimonial,
    deleteTestimonial,
    seedTestimonials
} from '../controllers/testimonialController.js';

const router = express.Router();

// Without a database, answer right away instead of letting every query
// wait 10 seconds for a connection that will never come.
router.use((req, res, next) => {
    if (process.env.MONGODB_URI) return next();
    res.status(503).json({ success: false, message: 'Testimonials database is not configured' });
});

// Public routes
router.get('/', getTestimonials);
router.get('/:id', getTestimonialById);

// Admin routes (need the x-admin-key header)
router.post('/', requireAdminKey, createTestimonial);
router.put('/:id', requireAdminKey, updateTestimonial);
router.delete('/:id', requireAdminKey, deleteTestimonial);

// Seed route
router.post('/seed', requireAdminKey, seedTestimonials);

export default router;
