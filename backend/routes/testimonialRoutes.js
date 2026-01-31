import express from 'express';
import {
    getTestimonials,
    getTestimonialById,
    createTestimonial,
    updateTestimonial,
    deleteTestimonial,
    seedTestimonials
} from '../controllers/testimonialController.js';

const router = express.Router();

// Public routes
router.get('/', getTestimonials);
router.get('/:id', getTestimonialById);

// Admin routes (in production, add auth middleware)
router.post('/', createTestimonial);
router.put('/:id', updateTestimonial);
router.delete('/:id', deleteTestimonial);

// Seed route
router.post('/seed', seedTestimonials);

export default router;
