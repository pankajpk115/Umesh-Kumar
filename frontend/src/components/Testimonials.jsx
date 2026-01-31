import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../api/api';

// Fallback testimonials if API fails
const fallbackTestimonials = [
    {
        name: "John Smith",
        role: "Creative Director",
        company: "Studio X",
        avatar: "JS",
        text: "Umesh delivered exceptional motion graphics that exceeded our expectations. His attention to detail and creative vision brought our brand to life.",
        rating: 5
    },
    {
        name: "Sarah Johnson",
        role: "Marketing Manager",
        company: "Tech Corp",
        avatar: "SJ",
        text: "Working with Umesh was a fantastic experience. He understood our requirements perfectly and delivered stunning visuals on time.",
        rating: 5
    },
    {
        name: "Mike Chen",
        role: "Founder",
        company: "StartupHub",
        avatar: "MC",
        text: "The quality of work is outstanding. Umesh is not just skilled but also a great communicator who keeps you updated throughout the project.",
        rating: 5
    },
];

const Testimonials = () => {
    const [testimonials, setTestimonials] = useState(fallbackTestimonials);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(1);
    const [loading, setLoading] = useState(true);

    // Fetch testimonials from API
    useEffect(() => {
        const fetchTestimonials = async () => {
            try {
                const response = await apiService.testimonials.getAll();
                if (response.success && response.data.length > 0) {
                    setTestimonials(response.data);
                }
            } catch (error) {
                console.log('Using fallback testimonials:', error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchTestimonials();
    }, []);

    // Auto-rotate testimonials
    useEffect(() => {
        if (testimonials.length === 0) return;

        const timer = setInterval(() => {
            setDirection(1);
            setCurrentIndex((prev) => (prev + 1) % testimonials.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [testimonials.length]);

    const slideVariants = {
        enter: (direction) => ({
            x: direction > 0 ? 100 : -100,
            opacity: 0,
        }),
        center: {
            x: 0,
            opacity: 1,
        },
        exit: (direction) => ({
            x: direction < 0 ? 100 : -100,
            opacity: 0,
        }),
    };

    const goTo = (index) => {
        setDirection(index > currentIndex ? 1 : -1);
        setCurrentIndex(index);
    };

    if (testimonials.length === 0) return null;

    return (
        <section className="py-20 relative overflow-hidden">
            <div className="container mx-auto px-6 lg:px-10">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-4xl lg:text-5xl font-space font-bold text-center mb-12"
                >
                    <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                        Client Testimonials
                    </span>
                </motion.h2>

                {/* Testimonial card */}
                <div className="max-w-3xl mx-auto relative h-[300px]">
                    <AnimatePresence mode="wait" custom={direction}>
                        <motion.div
                            key={currentIndex}
                            custom={direction}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.5, ease: 'easeInOut' }}
                            className="absolute inset-0 p-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl"
                        >
                            {/* Quote icon */}
                            <div className="text-5xl text-purple-500/30 mb-4">"</div>

                            {/* Text */}
                            <p className="text-lg text-white/80 font-inter leading-relaxed mb-6">
                                {testimonials[currentIndex].text}
                            </p>

                            {/* Author */}
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center font-bold text-white font-space">
                                    {testimonials[currentIndex].avatar}
                                </div>
                                <div>
                                    <h4 className="font-space font-semibold text-white">
                                        {testimonials[currentIndex].name}
                                    </h4>
                                    <p className="text-white/50 text-sm font-inter">
                                        {testimonials[currentIndex].role} @ {testimonials[currentIndex].company}
                                    </p>
                                </div>
                                {/* Stars */}
                                <div className="ml-auto flex gap-1">
                                    {[...Array(testimonials[currentIndex].rating || 5)].map((_, i) => (
                                        <span key={i} className="text-yellow-400">★</span>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Dots navigation */}
                <div className="flex justify-center gap-3 mt-8">
                    {testimonials.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => goTo(index)}
                            className={`w-3 h-3 rounded-full transition-all duration-300 ${index === currentIndex
                                    ? 'bg-purple-500 w-8'
                                    : 'bg-white/20 hover:bg-white/40'
                                }`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
