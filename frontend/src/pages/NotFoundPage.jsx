import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/50 to-slate-950 flex items-center justify-center px-6 relative overflow-hidden">
            {/* Background effects */}
            <div className="absolute inset-0 pointer-events-none">
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
                    transition={{ duration: 8, repeat: Infinity }}
                    className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
                />
                <motion.div
                    animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.15, 0.1] }}
                    transition={{ duration: 10, repeat: Infinity }}
                    className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-pink-500/15 rounded-full blur-3xl"
                />
            </div>

            <div className="relative z-10 text-center">
                {/* Glitchy 404 */}
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="relative"
                >
                    <motion.h1
                        animate={{
                            textShadow: [
                                '0 0 0px #a855f7',
                                '2px 2px 0px #ec4899, -2px -2px 0px #3b82f6',
                                '0 0 0px #a855f7',
                            ],
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="font-space font-black text-[150px] md:text-[200px] leading-none text-white/10"
                    >
                        404
                    </motion.h1>

                    {/* Overlay text */}
                    <motion.span
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-0 flex items-center justify-center font-space font-black text-[150px] md:text-[200px] leading-none bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent"
                    >
                        404
                    </motion.span>
                </motion.div>

                {/* Message */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-8"
                >
                    <h2 className="text-2xl md:text-3xl font-space font-bold text-white mb-4">
                        Frame Not Found
                    </h2>
                    <p className="text-white/50 font-inter max-w-md mx-auto mb-8">
                        Looks like this frame got cut from the timeline. Let's get you back to the main sequence.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-wrap justify-center gap-4">
                        <Link
                            to="/"
                            className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full font-inter font-semibold text-white hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300"
                        >
                            <span>Back to Home</span>
                            <motion.span
                                animate={{ x: [0, 5, 0] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                            >
                                →
                            </motion.span>
                        </Link>

                        <Link
                            to="/portfolio"
                            className="inline-flex items-center gap-2 px-8 py-4 border border-white/20 rounded-full font-inter font-semibold text-white/80 hover:text-white hover:border-purple-400/50 hover:bg-white/5 transition-all duration-300"
                        >
                            View Portfolio
                        </Link>
                    </div>
                </motion.div>

                {/* Film strip decoration */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-16 flex justify-center gap-2"
                >
                    {[...Array(7)].map((_, i) => (
                        <motion.div
                            key={i}
                            animate={{ opacity: [0.2, 0.5, 0.2] }}
                            transition={{ duration: 2, delay: i * 0.1, repeat: Infinity }}
                            className="w-4 h-6 bg-white/10 rounded-sm"
                        />
                    ))}
                </motion.div>
            </div>
        </div>
    );
};

export default NotFoundPage;
