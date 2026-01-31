import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaArtstation, FaInstagram, FaLinkedinIn, FaCode, FaGithub } from "react-icons/fa";

const Footer = () => {
  const [showDevPopup, setShowDevPopup] = useState(false);

  const socialLinks = [
    { icon: <FaArtstation />, link: "https://www.artstation.com/umeshkumar47", name: "ArtStation" },
    { icon: <FaInstagram />, link: "https://www.instagram.com/umeshkumar_69", name: "Instagram" },
    { icon: <FaLinkedinIn />, link: "https://www.linkedin.com/in/umesh-kumar-72204b1b4/", name: "LinkedIn" },
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-gradient-to-t from-slate-950 via-purple-950/30 to-transparent border-t border-white/5">

      {/* Animated gradient line */}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500 to-transparent"
      />

      <div className="container mx-auto px-6 lg:px-10 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">

          {/* Copyright */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-center md:text-left"
          >
            <p className="text-white/40 font-inter text-sm">
              © {new Date().getFullYear()}{" "}
              <span className="text-purple-400">Umesh Kumar</span>. All Rights Reserved.
            </p>
          </motion.div>

          {/* Social Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-4"
          >
            {socialLinks.map((item, idx) => (
              <motion.a
                key={idx}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.15, y: -3 }}
                whileTap={{ scale: 0.95 }}
                className="group relative w-11 h-11 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white/50 hover:text-white hover:border-purple-400/40 hover:bg-gradient-to-r hover:from-purple-500/20 hover:to-pink-500/20 transition-all duration-300"
                title={item.name}
              >
                <span className="text-lg">{item.icon}</span>

                {/* Glow effect */}
                <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-lg bg-purple-500/20" />
              </motion.a>
            ))}
          </motion.div>

          {/* Developer Credit */}
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            onClick={() => setShowDevPopup(!showDevPopup)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/40 hover:text-white hover:border-purple-400/30 transition-all duration-300"
          >
            <FaCode className="text-purple-400" />
            <span className="text-xs font-inter">Developer</span>
          </motion.button>
        </div>
      </div>

      {/* Developer Popup */}
      <AnimatePresence>
        {showDevPopup && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDevPopup(false)}
              className="fixed inset-0 z-[100]"
            />

            {/* Popup */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-20 right-6 z-[101] w-72 p-5 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-purple-500/10"
            >
              {/* Close button */}
              <button
                onClick={() => setShowDevPopup(false)}
                className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center rounded-full bg-white/10 text-white/50 hover:text-white hover:bg-white/20 transition-colors text-sm"
              >
                ×
              </button>

              {/* Content */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center font-bold text-white text-lg">
                  PK
                </div>
                <div>
                  <h4 className="font-space font-bold text-white text-sm">Pankaj Kumar</h4>
                  <p className="text-white/50 text-xs font-inter">Full Stack Developer</p>
                </div>
              </div>

              <p className="text-white/60 text-xs font-inter leading-relaxed mb-4">
                Crafted with ❤️ using React, Tailwind CSS, Framer Motion & Node.js
              </p>

              {/* Links */}
              <div className="flex gap-2">
                <a
                  href="https://github.com/pankajpk115"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white hover:border-purple-400/30 transition-all text-xs"
                >
                  <FaGithub />
                  <span>GitHub</span>
                </a>
                <a
                  href="https://www.linkedin.com/in/pankaj-kumar7678/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white hover:border-purple-400/30 transition-all text-xs"
                >
                  <FaLinkedinIn />
                  <span>LinkedIn</span>
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </footer>
  );
};

export default Footer;
