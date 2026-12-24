import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { apiService } from "../api/api";
import ResponsiveImage from "../components/ResponsiveImage";

const CARD_WIDTHS = [["(min-width: 1280px)", 25], ["(min-width: 1024px)", 33], ["(min-width: 640px)", 50], [null, 100]];

const PortfolioPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await apiService.projects.getAll();

        if (!data.success) {
          throw new Error(data.message || "Failed to fetch projects");
        }

        setProjects(data.data || []);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching projects:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const handleCardClick = (category) => {
    navigate(`/preview/${category.toLowerCase()}`);
  };

  // Loading state
  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
        <div className="flex flex-col items-center space-y-6">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="relative"
          >
            <div className="w-16 h-16 border-4 border-transparent border-t-purple-500 border-r-pink-500 rounded-full" />
            <div className="absolute inset-2 border-4 border-transparent border-b-purple-400/50 border-l-pink-400/50 rounded-full" />
          </motion.div>
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="font-inter text-white/60 tracking-widest uppercase text-sm"
          >
            Loading creative works...
          </motion.p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-red-950/20 to-slate-950 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center p-8 bg-red-500/10 backdrop-blur-xl rounded-2xl border border-red-500/20 max-w-md w-full"
        >
          <div className="text-red-400 text-5xl mb-4">⚠️</div>
          <p className="text-red-400 text-lg font-inter">{error}</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/50 to-slate-950 relative overflow-hidden pt-24 pb-20">

      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 15, repeat: Infinity }}
          className="absolute -top-40 -left-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-pink-500/15 rounded-full blur-3xl"
        />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 relative z-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          {/* <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-block px-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm text-white/60 font-inter mb-6"
          >
            🎨 Creative Portfolio
          </motion.span> */}

          <h1 className="font-space font-bold text-4xl sm:text-5xl lg:text-6xl xl:text-7xl">
            <span className="bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent">
              My Latest Works
            </span>
          </h1>
          <div className="mx-auto mt-4 w-32 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />

          <p className="text-white/50 text-lg mt-6 max-w-2xl mx-auto font-inter">
            Explore my creative journey through innovative projects and artistic expressions
          </p>
        </motion.div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {projects.length === 0 && !loading && (
            <div className="col-span-full text-center py-20">
              <div className="text-6xl mb-4 opacity-40">🎨</div>
              <p className="text-white/50 text-xl font-inter">No projects available at the moment</p>
            </div>
          )}

          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => handleCardClick(project.category)}
              className="group relative cursor-pointer"
              style={{ perspective: '1000px' }}
            >
              <motion.div
                animate={{
                  rotateX: hoveredIndex === index ? 5 : 0,
                  rotateY: hoveredIndex === index ? -5 : 0,
                  scale: hoveredIndex === index ? 1.02 : 1,
                }}
                transition={{ duration: 0.3 }}
                className="relative aspect-[9/16] rounded-3xl overflow-hidden bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg border border-white/10 shadow-xl"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Image */}
                <div className="absolute inset-0">
                  <ResponsiveImage
                    src={project.image}
                    boxRatio={9 / 16}
                    boxWidths={CARD_WIDTHS}
                    loading={index === 0 ? "eager" : "lazy"}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-500" />
                </div>

                {/* Content Overlay */}
                <div className="absolute inset-0 p-5 flex flex-col justify-end">
                  {/* Category Badge */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: hoveredIndex === index ? 1 : 0, y: hoveredIndex === index ? 0 : 10 }}
                    transition={{ duration: 0.3 }}
                    className="inline-flex self-start px-3 py-1.5 bg-gradient-to-r from-purple-500/80 to-pink-500/80 backdrop-blur-sm rounded-full text-white text-xs font-inter font-medium mb-3"
                  >
                    {project.category}
                  </motion.div>

                  {/* Title */}
                  <h4 className="text-white text-xl font-space font-bold leading-tight mb-2">
                    {project.title}
                  </h4>

                  {/* View Button */}
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: hoveredIndex === index ? 1 : 0, x: hoveredIndex === index ? 0 : -10 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                    className="inline-flex items-center text-white/80 hover:text-white transition-colors"
                  >
                    <span className="text-sm font-inter mr-2">View Project</span>
                    <motion.span
                      animate={{ x: hoveredIndex === index ? [0, 5, 0] : 0 }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      →
                    </motion.span>
                  </motion.div>
                </div>

                {/* Shine Effect */}
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: hoveredIndex === index ? '100%' : '-100%' }}
                  transition={{ duration: 0.6 }}
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12"
                />

                {/* Glow border */}
                <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-0 rounded-3xl border-2 border-purple-500/30" />
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-12"
        >
          <a
            href="#"
            className="group inline-flex items-center gap-3 px-8 py-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full font-inter font-medium text-white hover:border-purple-400/30 hover:bg-white/10 transition-all duration-300 hover:scale-105"
          >
            <span>View All Works</span>
            <motion.span
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              →
            </motion.span>
          </a>
        </motion.div>
      </div>
    </div>
  );
};

export default PortfolioPage;
