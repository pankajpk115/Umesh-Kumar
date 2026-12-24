import React, { useEffect, useState } from 'react';

// Kept separate so each typed letter re-renders only this text, not the page
const TypewriterText = ({ text, speed = 100 }) => {
    const [length, setLength] = useState(0);

    useEffect(() => {
        if (length >= text.length) return;
        const timer = setTimeout(() => setLength(length + 1), speed);
        return () => clearTimeout(timer);
    }, [length, text, speed]);

    return text.slice(0, length);
};

export default TypewriterText;
