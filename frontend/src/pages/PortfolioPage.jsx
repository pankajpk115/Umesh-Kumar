import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const PortfolioPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE_URL = import.meta.env.PROD
    ? `https://umesh-kumar-backend.onrender.com/api/projects`
    : "http://localhost:5000/api/projects"; // Local development

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetch(API_BASE_URL);
        const data = await res.json();

        if (!res.ok || !data.success) {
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

  // ✅ Loading state
  if (loading)
    return (
      <div className="fixed top-0 left-0 z-50 w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-center transition-all ease-out duration-500">
      <div className="flex flex-col items-center space-y-6">
        {/* Loader spinner with gradient border */}
        <div className="relative">
          <div className="w-16 h-16 border-4 border-transparent border-t-purple-400 border-r-pink-400 rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-b-purple-300/40 border-l-pink-300/40 rounded-full animate-spin-slow"></div>
        </div>

        {/* Loading Text */}
        <p className="font-lora text-lg text-white/80 tracking-[4px] uppercase animate-pulse">
          Loading Creative works....
        </p>
      </div>
    </div>
    );

  // ❌ Error state
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-red-900/20 to-slate-900 px-4">
        <div className="text-center p-6 sm:p-8 bg-red-500/10 backdrop-blur-lg rounded-2xl border border-red-500/20 max-w-md w-full">
          <div className="text-red-400 text-5xl sm:text-6xl mb-4">⚠</div>
          <p className="text-red-400 text-lg sm:text-xl font-medium">{error}</p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900 relative overflow-hidden mt-[60px]">
      {/* Background glow effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-64 sm:w-80 h-64 sm:h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute -bottom-32 -right-32 w-72 sm:w-96 h-72 sm:h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        ></div>
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 sm:w-64 h-48 sm:h-64 bg-blue-500/5 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "4s" }}
        ></div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 relative z-10">
        {/* Heading */}
        <div className="pt-8 sm:pt-10 pb-8 text-center">
          <div className="relative inline-block">
            <h1 className="font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent leading-tight font-lora">
              My Latest Works
            </h1>
            <div className="relative -bottom-1 w-full h-[1.5px] bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
          </div>
          <p className="text-white/60 text-base sm:text-lg md:text-xl mt-6 sm:mt-8 max-w-2xl mx-auto leading-relaxed">
            Discover my creative journey through innovative projects and artistic expressions
          </p>
        </div>

        {/* Projects grid */}
        <div className="flex flex-wrap justify-center gap-5 sm:gap-6">
          {projects.length === 0 && !loading && (
            <div className="col-span-full text-center py-16 sm:py-20">
              <div className="text-5xl sm:text-6xl mb-4 opacity-40">🎨</div>
              <p className="text-white/60 text-lg sm:text-xl">No projects available at the moment</p>
            </div>
          )}

          {projects.map((project, index) => (
            <div
              key={project.id}
              onClick={() => handleCardClick(project.category)}
              className="relative group flex flex-col items-center 
                         w-full sm:w-[48%] lg:w-[30%] xl:w-[22%] 
                         h-[74vh] sm:h-[84vh] lg:h-[78vh] xl:h-[78vh]
                         p-1 rounded-3xl cursor-pointer transform transition-all duration-500 hover:scale-105"
              style={{
                animationDelay: `${index * 0.1}s`,
                animation: "fadeInUp 0.8s ease-out forwards",
              }}
            >
              {/* Card container */}
              <div className="relative h-full w-full rounded-3xl overflow-hidden bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg border border-white/20 shadow-2xl group-hover:shadow-purple-500/25 transition-all duration-500">
                {/* Project image */}
                <div className="absolute aspect-[9/16] inset-0 overflow-hidden rounded-2xl">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500"></div>
                </div>

                {/* Overlay content */}
                <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-end">
                  <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                    {/* Category */}
                    <div className="inline-block px-2 sm:px-3 py-1 bg-gradient-to-r from-purple-500/80 to-pink-500/80 backdrop-blur-sm rounded-full text-white text-xs sm:text-sm font-medium mb-2 sm:mb-3 opacity-0 group-hover:opacity-100 transition-all duration-500 delay-100">
                      {project.category}
                    </div>
                    {/* Title */}
                    <h4 className="text-white text-lg sm:text-xl lg:text-2xl font-bold leading-tight mb-2 opacity-90 group-hover:opacity-100 transition-opacity duration-500">
                      {project.title}
                    </h4>
                    {/* Button */}
                    <div className="opacity-0 group-hover:opacity-100 transition-all duration-500 delay-200">
                      <div className="inline-flex items-center text-white/90 hover:text-white transition-colors">
                        <span className="text-xs sm:text-sm font-medium mr-2">View Project</span>
                        <svg
                          className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Shine effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Button */}
        <div className="text-center mt-8 sm:mt-10 pb-16 sm:pb-20">
          <a
            className="group relative inline-flex items-center px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-lg border border-white/20 rounded-full font-lora font-medium text-white text-sm sm:text-base md:text-lg hover:from-purple-500/20 hover:to-pink-500/20 hover:border-purple-400/30 transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/25"
            href="#"
          >
            <span className="relative z-10">View All Works</span>
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 ml-2 transform group-hover:translate-x-1 transition-transform duration-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 rounded-full"></div>
            </div>
          </a>
        </div>
      </div>

      {/* Animations */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-reverse {
          animation-direction: reverse;
        }
      `}</style>
    </div>
  );
};

export default PortfolioPage;
