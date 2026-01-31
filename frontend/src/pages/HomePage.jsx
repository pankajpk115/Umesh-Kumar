import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import AnimatedCounter from '../components/AnimatedCounter';
import VideoModal from '../components/VideoModal';
import Testimonials from '../components/Testimonials';
import ClientMarquee from '../components/ClientMarquee';

const HomePage = () => {
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [typedText, setTypedText] = useState('');
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const fullText = "Motion Graphic Artist";

  // Typewriter effect
  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index <= fullText.length) {
        setTypedText(fullText.slice(0, index));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 100);
    return () => clearInterval(timer);
  }, []);

  const experiences = [
    {
      year: 'Oct 2023 – Current',
      title: 'Sr. Mo-graphic Artist @Content Studio',
      desc: `Content Studio is a full-service film, video and media production company. As a Senior Motion Graphic Artist, I lead the creation of engaging 2D motion graphics videos, combining raw footage with graphic elements to deliver cohesive and compelling visual stories. My role includes graphic design tasks, collaborating directly with clients, and reviewing junior team members' work.`
    },
    {
      year: 'Jul 2022 – Sep 2023',
      title: 'Mo-graphic Artist @Essence Studios',
      desc: `Essence studios is an explainer video production company. As a Video Editor and Motion Graphics Artist, I specialize in creating engaging, dynamic content for various platforms. My expertise spans short-form videos (Reels), long-form content (Podcasts), and graphic design elements.`
    },
    {
      year: 'Mar 2021 – Dec 2021',
      title: 'Video Editor @Ink Digital',
      desc: `Inks Digital is a marketing company. As a Graphic Artist, my primary role involved creating clean, high-quality PNG cutouts from images and contributing to rotoscoping tasks with precise object isolation.`
    },
  ];

  const skills = [
    { name: "After Effects", icon: "🎬", level: 95 },
    { name: "Premiere Pro", icon: "🎥", level: 90 },
    { name: "Photoshop", icon: "🎨", level: 85 },
    { name: "3D Animation", icon: "🌐", level: 80 },
    { name: "Camera Handling", icon: "📷", level: 75 },
    { name: "Communication", icon: "💬", level: 90 },
  ];

  const stats = [
    { num: "4+", label: "Years of Experience", icon: "⏱️" },
    { num: "100+", label: "Projects Done", icon: "🚀" },
    { num: "100+", label: "Happy Clients", icon: "😊" },
  ];

  const toggleExpand = (idx) => {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/50 to-slate-950 text-white overflow-hidden">

      {/* Animated background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-purple-500/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            x: [0, -30, 0],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-pink-500/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-1/3 right-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-2xl"
        />
      </div>

      <div className="relative z-10 px-6 lg:px-10 xl:px-14 pt-28 lg:pt-32">

        {/* Hero Section */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="xl:flex items-center gap-12 py-16"
        >
          {/* Left Content */}
          <motion.div variants={itemVariants} className="w-full xl:w-3/4 space-y-6">
            {/* Greeting badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm"
            >
              <motion.span
                animate={{ rotate: [0, 20, -20, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                👋
              </motion.span>
              <span className="text-white/70 text-sm font-inter">Welcome to my portfolio</span>
            </motion.div>

            {/* Main heading */}
            <h1 className="font-space font-bold text-4xl sm:text-5xl lg:text-6xl xl:text-7xl leading-tight">
              <span className="text-white">Hi! I'm </span>
              <span className="relative">
                <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent animate-gradient-x bg-[length:200%_auto]">
                  Umesh Kumar
                </span>
                <motion.span
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="text-pink-400"
                >
                  .
                </motion.span>
              </span>
            </h1>

            {/* Typewriter subtitle */}
            <h2 className="font-inter font-light text-2xl lg:text-3xl xl:text-4xl text-white/70">
              A Professional{' '}
              <span className="text-purple-400 font-medium">
                {typedText}
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="text-pink-400"
                >
                  |
                </motion.span>
              </span>
            </h2>

            {/* Description */}
            <motion.p
              variants={itemVariants}
              className="text-lg text-white/60 max-w-2xl leading-relaxed font-inter"
            >
              I'm a professional motion graphic designer with{' '}
              <span className="text-purple-400 font-semibold">4+ years</span> of experience
              creating dynamic and engaging visuals across motion graphics, video editing,
              graphic design, 3D animation, and 3D modeling.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div variants={itemVariants} className="flex flex-wrap gap-4 pt-4">
              <Link
                to="/contact"
                className="group relative inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full font-inter font-semibold text-white overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/30 hover:scale-105"
              >
                <span className="relative z-10">Let's Connect</span>
                <motion.span
                  className="relative z-10"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  →
                </motion.span>
                <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>

              <a
                href="/assets/Umesh_Resume.pdf"
                download="Umesh_Resume.pdf"
                target="_blank"
                className="group inline-flex items-center gap-2 px-8 py-4 border border-white/20 rounded-full font-inter font-semibold text-white/80 hover:text-white hover:border-purple-400/50 hover:bg-white/5 transition-all duration-300 hover:scale-105"
              >
                <span>Download Resume</span>
                <span className="group-hover:translate-y-1 transition-transform duration-300">↓</span>
              </a>
            </motion.div>
          </motion.div>

          {/* Right - Stats Cards */}
          <motion.div
            variants={containerVariants}
            className="w-full mt-12 xl:mt-0 xl:w-1/4 flex xl:flex-col justify-center gap-4 xl:gap-6"
          >
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -5 }}
                className="group relative p-6 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl text-center overflow-hidden transition-all duration-300 hover:border-purple-400/30 hover:shadow-lg hover:shadow-purple-500/10"
              >
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 to-pink-500/0 group-hover:from-purple-500/10 group-hover:to-pink-500/10 transition-all duration-500" />

                <div className="relative z-10">
                  <span className="text-2xl mb-2 block">{stat.icon}</span>
                  <h2 className="text-3xl lg:text-4xl font-bold font-space bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    <AnimatedCounter target={parseInt(stat.num)} suffix="+" duration={2} />
                  </h2>
                  <p className="text-white/60 mt-1 text-sm font-inter">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* Education & Experience Section */}
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="grid xl:grid-cols-2 gap-10 lg:gap-14 mt-20"
        >
          {/* Education */}
          <div>
            <motion.h2
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-4xl lg:text-5xl font-space font-bold text-center mb-10"
            >
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Education
              </span>
            </motion.h2>

            {[
              { year: 'Oct 2020 - Oct 2022', title: 'MAAC – ADIDG', desc: 'Advanced Program in Interactive Design & Games' },
              { year: 'Apr - Jun 2020', title: 'Senior Secondary (Commerce)', desc: 'Global Public School' },
              { year: 'Apr - Jun 2018', title: 'Secondary School (10th)', desc: 'Global Public School' },
            ].map((edu, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ x: 5 }}
                className="group p-6 bg-white/5 hover:bg-white/10 backdrop-blur-sm border border-white/10 hover:border-purple-400/30 rounded-2xl transition-all duration-300 mb-4"
              >
                <span className="inline-block px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-xs font-inter font-medium mb-3">
                  {edu.year}
                </span>
                <h3 className="text-xl font-space font-semibold text-white mb-1">{edu.title}</h3>
                <p className="text-white/60 font-inter">{edu.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Experience */}
          <div>
            <motion.h2
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-4xl lg:text-5xl font-space font-bold text-center mb-10"
            >
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Experience
              </span>
            </motion.h2>

            {experiences.map((exp, idx) => {
              const isExpanded = expandedIndex === idx;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  viewport={{ once: true }}
                  className="group p-6 bg-white/5 hover:bg-white/10 backdrop-blur-sm border border-white/10 hover:border-purple-400/30 rounded-2xl transition-all duration-300 mb-4"
                >
                  <span className="inline-block px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-inter font-medium mb-3">
                    {exp.year}
                  </span>
                  <h3 className="text-xl font-space font-semibold text-white mb-2">{exp.title}</h3>
                  <p className="text-white/60 font-inter leading-relaxed">
                    {isExpanded ? exp.desc : `${exp.desc.slice(0, 100)}...`}
                    <button
                      onClick={() => toggleExpand(idx)}
                      className="ml-2 text-purple-400 hover:text-purple-300 font-medium text-sm transition-colors"
                    >
                      {isExpanded ? "See Less" : "See More"}
                    </button>
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* Skills Section */}
        <motion.section
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="py-20"
        >
          <h2 className="text-4xl font-space font-bold text-center mb-12">
            <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
              Skills & Expertise
            </span>
          </h2>

          <div className="max-w-3xl mx-auto space-y-6">
            {skills.map((skill, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                viewport={{ once: true }}
                className="group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl group-hover:scale-110 transition-transform duration-300">
                      {skill.icon}
                    </span>
                    <h3 className="text-lg font-inter font-medium text-white/90 group-hover:text-white transition-colors">
                      {skill.name}
                    </h3>
                  </div>
                  <span className="text-sm font-inter font-semibold text-purple-400">
                    {skill.level}%
                  </span>
                </div>

                {/* Progress bar background */}
                <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/10">
                  {/* Animated progress fill */}
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${skill.level}%` }}
                    transition={{ delay: i * 0.1 + 0.3, duration: 1, ease: "easeOut" }}
                    viewport={{ once: true }}
                    className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 rounded-full relative overflow-hidden"
                  >
                    {/* Shimmer effect */}
                    <motion.div
                      animate={{ x: ['-100%', '200%'] }}
                      transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
                    />
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Client Marquee */}
        <ClientMarquee />

        {/* Testimonials */}
        <Testimonials />
      </div>

      {/* Video Modal */}
      <VideoModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        videoUrl="https://www.youtube.com/embed/dQw4w9WgXcQ"
        title="My Showreel"
      />
    </div>
  );
};

export default HomePage;
