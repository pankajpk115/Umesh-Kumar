import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ImageLightbox = ({ isOpen, onClose, imageSrc, title }) => {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl"
                    onClick={onClose}
                >
                    {/* Close button */}
                    <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        onClick={onClose}
                        className="absolute top-6 right-6 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-colors z-10"
                    >
                        <span className="text-2xl">×</span>
                    </motion.button>

                    {/* Title */}
                    {title && (
                        <motion.h3
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="absolute top-6 left-6 text-white font-space font-bold text-xl"
                        >
                            {title}
                        </motion.h3>
                    )}

                    {/* Image container */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ type: 'spring', damping: 25 }}
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-w-6xl max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl shadow-purple-500/20 border border-white/10"
                    >
                        <img
                            src={imageSrc}
                            alt={title || 'Image'}
                            className="w-full h-full object-contain"
                        />
                    </motion.div>

                    {/* Instructions */}
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="absolute bottom-6 text-white/40 text-sm font-inter"
                    >
                        Click outside to close
                    </motion.p>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default ImageLightbox;
