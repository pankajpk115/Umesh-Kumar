import Testimonial from '../models/Testimonial.js';

// Get all active testimonials
export const getTestimonials = async (req, res) => {
    try {
        const testimonials = await Testimonial.find({ isActive: true })
            .sort({ order: 1, createdAt: -1 })
            .lean();

        res.status(200).json({
            success: true,
            data: testimonials
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching testimonials',
            error: error.message
        });
    }
};

// Get single testimonial
export const getTestimonialById = async (req, res) => {
    try {
        const testimonial = await Testimonial.findById(req.params.id);

        if (!testimonial) {
            return res.status(404).json({
                success: false,
                message: 'Testimonial not found'
            });
        }

        res.status(200).json({
            success: true,
            data: testimonial
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching testimonial',
            error: error.message
        });
    }
};

// Create new testimonial
export const createTestimonial = async (req, res) => {
    try {
        const { name, role, company, avatar, text, rating, order } = req.body;

        const avatarInitials = avatar || name.split(' ').map(n => n[0]).join('').toUpperCase();

        const testimonial = await Testimonial.create({
            name,
            role,
            company,
            avatar: avatarInitials,
            text,
            rating: rating || 5,
            order: order || 0
        });

        res.status(201).json({
            success: true,
            data: testimonial
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating testimonial',
            error: error.message
        });
    }
};

// Update testimonial
export const updateTestimonial = async (req, res) => {
    try {
        const testimonial = await Testimonial.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!testimonial) {
            return res.status(404).json({
                success: false,
                message: 'Testimonial not found'
            });
        }

        res.status(200).json({
            success: true,
            data: testimonial
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating testimonial',
            error: error.message
        });
    }
};

// Delete testimonial
export const deleteTestimonial = async (req, res) => {
    try {
        const testimonial = await Testimonial.findByIdAndDelete(req.params.id);

        if (!testimonial) {
            return res.status(404).json({
                success: false,
                message: 'Testimonial not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Testimonial deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting testimonial',
            error: error.message
        });
    }
};

// Seed sample testimonials
export const seedTestimonials = async (req, res) => {
    try {
        const count = await Testimonial.countDocuments();
        if (count > 0) {
            return res.status(200).json({
                success: true,
                message: 'Testimonials already seeded',
                count
            });
        }

        const sampleTestimonials = [
            {
                name: "John Smith",
                role: "Creative Director",
                company: "Studio X",
                avatar: "JS",
                text: "Umesh delivered exceptional motion graphics that exceeded our expectations. His attention to detail and creative vision brought our brand to life.",
                rating: 5,
                order: 1
            },
            {
                name: "Sarah Johnson",
                role: "Marketing Manager",
                company: "Tech Corp",
                avatar: "SJ",
                text: "Working with Umesh was a fantastic experience. He understood our requirements perfectly and delivered stunning visuals on time.",
                rating: 5,
                order: 2
            },
            {
                name: "Mike Chen",
                role: "Founder",
                company: "StartupHub",
                avatar: "MC",
                text: "The quality of work is outstanding. Umesh is not just skilled but also a great communicator who keeps you updated throughout the project.",
                rating: 5,
                order: 3
            }
        ];

        await Testimonial.insertMany(sampleTestimonials);

        res.status(201).json({
            success: true,
            message: 'Sample testimonials seeded successfully',
            count: sampleTestimonials.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error seeding testimonials',
            error: error.message
        });
    }
};
