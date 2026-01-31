import React from 'react';
import { motion } from 'framer-motion';

const clients = [
    { name: 'Content Studio', logo: '🎬' },
    { name: 'Essence Studios', logo: '🎨' },
    { name: 'Ink Digital', logo: '🖌️' },
    { name: 'Tech Corp', logo: '💻' },
    { name: 'Creative Agency', logo: '✨' },
    { name: 'Media House', logo: '📺' },
    { name: 'Brand Studio', logo: '🏢' },
    { name: 'Design Lab', logo: '🔬' },
];

const ClientMarquee = () => {
    // Double the clients for seamless loop
    const allClients = [...clients, ...clients];

    return (
        <section className="py-16 overflow-hidden border-y border-white/5">
            <div className="container mx-auto px-6 lg:px-10 mb-8">
                <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    className="text-center text-white/40 font-inter text-sm uppercase tracking-widest"
                >
                    Trusted by amazing companies
                </motion.p>
            </div>

            {/* Marquee container */}
            <div className="relative">
                {/* Gradient masks */}
                <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-slate-950 to-transparent z-10" />
                <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-slate-950 to-transparent z-10" />

                {/* Scrolling content */}
                <motion.div
                    animate={{ x: ['0%', '-50%'] }}
                    transition={{
                        duration: 20,
                        ease: 'linear',
                        repeat: Infinity,
                    }}
                    className="flex gap-12 whitespace-nowrap"
                >
                    {allClients.map((client, index) => (
                        <div
                            key={index}
                            className="flex items-center gap-3 px-6 py-4 bg-white/5 rounded-xl border border-white/10 hover:border-purple-400/30 transition-colors duration-300"
                        >
                            <span className="text-3xl">{client.logo}</span>
                            <span className="text-white/60 font-inter font-medium">{client.name}</span>
                        </div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
};

export default ClientMarquee;
