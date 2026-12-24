import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BsGlobe, BsInstagram, BsLinkedin } from 'react-icons/bs';

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  // Track scroll for header styling
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  const handleNavLinkClick = () => {
    setMenuOpen(false);
  };

  const isActiveLink = (path) => location.pathname === path;

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Portfolio', path: '/portfolio' },
    { name: 'Hire Me', path: '/contact' },
  ];

  const socialLinks = [
    { name: 'instagram', Icon: BsInstagram, url: 'https://www.instagram.com/umeshkumar_69' },
    { name: 'globe', Icon: BsGlobe, url: 'https://www.artstation.com/umeshkumar47' },
    { name: 'linkedin', Icon: BsLinkedin, url: 'https://www.linkedin.com/in/umesh-kumar-72204b1b4/' },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 w-full h-20 z-50 transition-all duration-500 ${scrolled
        ? 'bg-slate-950/95 backdrop-blur-2xl shadow-lg shadow-purple-500/5 border-b border-white/5'
        : 'bg-slate-950/80 backdrop-blur-xl border-b border-white/5'
        }`}
    >
      {/* Animated gradient border */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: scrolled ? 1 : 0 }}
        transition={{ duration: 0.4 }}
        className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500"
      />

      <div className="container mx-auto w-full h-20 flex items-center justify-between px-6 lg:px-10 xl:px-14">
        {/* Logo */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="uppercase font-bold tracking-[3px] font-space text-2xl"
        >
          <Link to="/" onClick={handleNavLinkClick} className="relative group flex items-center">
            <motion.span
              className="relative bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent"
              whileHover={{ scale: 1.05 }}
            >
              Umesh
            </motion.span>
            <motion.span
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-pink-400 text-3xl"
            >
              .
            </motion.span>
            <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-full transition-all duration-300" />
          </Link>
        </motion.div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center space-x-2">
          {navItems.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
            >
              <Link
                to={item.path}
                onClick={handleNavLinkClick}
                className={`relative group px-5 py-2.5 rounded-full font-inter font-medium text-[15px] transition-all duration-300 ${isActiveLink(item.path)
                  ? 'text-white bg-gradient-to-r from-purple-500/30 to-pink-500/30 border border-purple-400/40'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
              >
                <span className="relative z-10">{item.name}</span>

                {/* Hover glow effect */}
                <motion.div
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500/0 to-pink-500/0 group-hover:from-purple-500/20 group-hover:to-pink-500/20 transition-all duration-300"
                />

                {/* Active indicator dot */}
                {isActiveLink(item.path) && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-pink-400"
                    transition={{ type: 'spring', bounce: 0.3 }}
                  />
                )}
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Social Links - Desktop */}
        <ul className="hidden lg:flex items-center space-x-3">
          {socialLinks.map((icon, idx) => (
            <motion.li
              key={idx}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + idx * 0.1, type: 'spring' }}
              whileHover={{ scale: 1.15, y: -2 }}
              className="list-none"
            >
              <a
                href={icon.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-gradient-to-r hover:from-purple-500/30 hover:to-pink-500/30 border border-white/20 hover:border-purple-400/40 text-white/70 hover:text-white transition-all duration-300"
              >
                <icon.Icon className="text-lg" />

                {/* Glow effect */}
                <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-lg bg-purple-500/30" />
              </a>
            </motion.li>
          ))}
        </ul>

        {/* Mobile Menu Toggle */}
        <motion.button
          onClick={() => setMenuOpen(!menuOpen)}
          whileTap={{ scale: 0.95 }}
          className="lg:hidden relative w-12 h-12 flex items-center justify-center rounded-xl bg-white/10 border border-white/20 focus:outline-none"
          aria-label="Toggle navigation menu"
        >
          <div className="relative w-6 h-5 flex flex-col justify-between">
            <motion.span
              animate={{
                rotate: menuOpen ? 45 : 0,
                y: menuOpen ? 8 : 0,
              }}
              className="block w-full h-0.5 bg-gradient-to-r from-white to-purple-200 rounded-full origin-left"
            />
            <motion.span
              animate={{ opacity: menuOpen ? 0 : 1, scaleX: menuOpen ? 0 : 1 }}
              className="block w-full h-0.5 bg-gradient-to-r from-white to-purple-200 rounded-full"
            />
            <motion.span
              animate={{
                rotate: menuOpen ? -45 : 0,
                y: menuOpen ? -8 : 0,
              }}
              className="block w-full h-0.5 bg-gradient-to-r from-white to-purple-200 rounded-full origin-left"
            />
          </div>
        </motion.button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden absolute top-20 left-0 right-0 bg-slate-900/95 backdrop-blur-2xl border-b border-white/10 overflow-hidden"
          >
            <div className="container mx-auto px-6 py-6 space-y-4">
              {navItems.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Link
                    to={item.path}
                    onClick={handleNavLinkClick}
                    className={`block px-4 py-3 rounded-xl font-inter font-medium text-lg transition-all duration-300 ${isActiveLink(item.path)
                      ? 'text-white bg-gradient-to-r from-purple-500/30 to-pink-500/30 border border-purple-400/30'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                  >
                    {item.name}
                  </Link>
                </motion.div>
              ))}

              {/* Mobile Social Links */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex justify-center space-x-4 pt-4 border-t border-white/10"
              >
                {socialLinks.map((icon, idx) => (
                  <a
                    key={idx}
                    href={icon.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 flex items-center justify-center rounded-full bg-white/10 border border-white/20 text-white/70 hover:text-white hover:bg-purple-500/20 transition-all duration-300"
                  >
                    <icon.Icon className="text-xl" />
                  </a>
                ))}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Header;
