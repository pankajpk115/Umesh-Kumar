import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ToastContext = createContext();

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'success', duration = 4000) => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message, type }]);

        setTimeout(() => {
            setToasts((prev) => prev.filter((toast) => toast.id !== id));
        }, duration);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ addToast, removeToast }}>
            {children}
            <ToastContainer toasts={toasts} removeToast={removeToast} />
        </ToastContext.Provider>
    );
};

const ToastContainer = ({ toasts, removeToast }) => {
    return (
        <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-3">
            <AnimatePresence>
                {toasts.map((toast) => (
                    <Toast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
                ))}
            </AnimatePresence>
        </div>
    );
};

const Toast = ({ message, type, onClose }) => {
    const styles = {
        success: {
            bg: 'bg-green-500/10 border-green-500/30',
            icon: '✅',
            text: 'text-green-400',
        },
        error: {
            bg: 'bg-red-500/10 border-red-500/30',
            icon: '❌',
            text: 'text-red-400',
        },
        info: {
            bg: 'bg-blue-500/10 border-blue-500/30',
            icon: 'ℹ️',
            text: 'text-blue-400',
        },
        warning: {
            bg: 'bg-yellow-500/10 border-yellow-500/30',
            icon: '⚠️',
            text: 'text-yellow-400',
        },
    };

    const style = styles[type] || styles.success;

    return (
        <motion.div
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className={`flex items-center gap-3 px-5 py-4 rounded-xl backdrop-blur-xl border shadow-lg ${style.bg}`}
        >
            <span className="text-xl">{style.icon}</span>
            <p className={`font-inter text-sm ${style.text}`}>{message}</p>
            <button
                onClick={onClose}
                className="ml-2 text-white/40 hover:text-white/70 transition-colors"
            >
                ×
            </button>
        </motion.div>
    );
};

export default ToastProvider;
