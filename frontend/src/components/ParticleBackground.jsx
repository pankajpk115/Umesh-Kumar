import React, { useState } from 'react';

const createParticles = () =>
    Array.from({ length: 50 }, (_, id) => {
        const size = Math.random() * 4 + 1;
        const opacity = Math.random() * 0.5 + 0.1;
        return {
            id,
            style: {
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: size,
                height: size,
                opacity,
                '--drift-x': `${Math.random() * 50 - 25}px`,
                '--drift-y': '-100px',
                '--drift-scale': 1.5,
                '--drift-opacity': Math.min(opacity * 2, 1),
                animationDuration: `${Math.random() * 20 + 10}s`,
                animationDelay: `${Math.random() * 5}s`,
            },
        };
    });

const orb = (x, y, scale, duration) => ({
    '--drift-x': x,
    '--drift-y': y,
    '--drift-scale': scale,
    '--drift-opacity': 1,
    animationDuration: duration,
});

// Animated in CSS (see .drift in index.css) so the browser can run it on the
// GPU instead of updating every particle from JavaScript on each frame.
const ParticleBackground = () => {
    const [particles] = useState(createParticles);

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
            {particles.map(({ id, style }) => (
                <div key={id} className="drift absolute rounded-full bg-purple-400/30" style={style} />
            ))}

            {/* Larger floating orbs */}
            <div
                className="drift absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl"
                style={orb('20px', '-30px', 1.1, '8s')}
            />
            <div
                className="drift absolute bottom-1/4 right-1/4 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl"
                style={orb('-30px', '40px', 1.1, '10s')}
            />
            <div
                className="drift absolute top-1/2 right-1/3 w-48 h-48 bg-blue-500/5 rounded-full blur-2xl"
                style={orb('0px', '20px', 1.2, '12s')}
            />
        </div>
    );
};

export default ParticleBackground;
