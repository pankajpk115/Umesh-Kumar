import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; // ⬅ useNavigate added
import { motion } from "framer-motion";

const Preview = () => {
  const { category } = useParams();
  const navigate = useNavigate(); // ⬅ hook for navigation

  const [groupedVideos, setGroupedVideos] = useState({});
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE_URL = import.meta.env.PROD
    ? "https://umesh-kumar-backend.onrender.com/api"
    : "http://localhost:5000/api";

  useEffect(() => {
    const fetchVideos = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`${API_BASE_URL}/videos`);
        if (!res.ok) throw new Error("Failed to fetch videos");

        const data = await res.json();
        const allVideos = data.data || [];

        const filtered = allVideos.filter(
          (v) => v.category?.toLowerCase() === category?.toLowerCase()
        );

        const grouped = {};
        filtered.forEach((v) => {
          const type = v.type || "other";
          if (!grouped[type]) grouped[type] = [];
          grouped[type].push(v);
        });

        setGroupedVideos(grouped);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, [category]);

  const openVideo = (video) => setSelectedVideo(video);
  const closeVideo = () => setSelectedVideo(null);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-white/80 text-lg animate-pulse">Loading videos...</div>
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-500/10 text-red-400">
        <p>{error}</p>
      </div>
    );

  // 🚀 Navigation Buttons

  const NavigationButtons = () => {
    const navigate = useNavigate();

    return (
      <div className="fixed top-1/2 left-0 right-0 z-50 flex justify-between px-6">
        {/* Back Button (left) */}
        <button
          onClick={() => navigate(-1)}
          className="w-12 h-12 rounded-full bg-white/10 hover:bg-purple-500/30 
                   text-white shadow-lg flex items-center justify-center 
                   transition transform -translate-y-1/2"
        >
          ←
        </button>

        {/* Forward Button (right) */}
        <button
          onClick={() => navigate(1)}
          className="w-12 h-12 rounded-full bg-white/10 hover:bg-pink-500/30 
                   text-white shadow-lg flex items-center justify-center 
                   transition transform -translate-y-1/2"
        >
          →
        </button>
      </div>
    );
  };


  const renderLayout = (type, items) => {
    const gridAnimations = {
      hidden: { opacity: 0, y: 30 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
    };

    const gridProps = {
      initial: "hidden",
      whileInView: "visible",
      variants: gridAnimations,
      viewport: { once: true },
      className: "",
    };

    let aspect = "aspect-[16/9]";
    const disableClick = ["banner", "poster", "youtube-thumbnail", "youtube-banner"].includes(type);

    switch (type) {
      case "banner":
        gridProps.className = "grid grid-cols-1 lg:grid-cols-1 gap-8";
        aspect = "aspect-[3/1]";
        break;
      case "poster":
        gridProps.className = "grid sm:grid-cols-2 lg:grid-cols-4 gap-8";
        aspect = "aspect-[9/16]";
        break;
      case "youtube-banner":
        gridProps.className = "flex flex-col gap-8";
        aspect = "aspect-[4/1]";
        break;
      case "youtube-thumbnail":
      case "video":
      case "podcast":
        gridProps.className = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8";
        aspect = "aspect-[16/9]";
        break;
      case "3d-animation":
        gridProps.className = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8";
        aspect = "aspect-[16/9]";
        break;
      case "reel":
        gridProps.className = "grid grid-cols-2 md:grid-cols-4 gap-6";
        aspect = "aspect-[9/16]";
        break;
      case "3d-modeling":
        gridProps.className = "grid grid-cols-2 md:grid-cols-4 gap-6";
        return (
          <motion.div {...gridProps}>
            {items.map((video, index) => (
              <ImageCard
                key={video.id}
                image={video.imgUrl}
                aspect="aspect-[9/16]"
                delay={index * 0.1}
              />
            ))}
          </motion.div>
        );
      default:
        gridProps.className = "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8";
    }

    return (
      <motion.div {...gridProps}>
        {items.map((video, index) => (
          <VideoCard
            key={video.id}
            video={video}
            aspect={aspect}
            fullWidth={type === "youtube-banner"}
            onClick={disableClick ? null : () => openVideo(video)}
            disableHover={disableClick}
            delay={index * 0.1}
          />
        ))}
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900 relative overflow-hidden gap-10">
      {/* 🚀 Navigation Buttons */}

      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute -bottom-40 -right-40 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        ></div>
        <div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/5 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "4s" }}
        ></div>
      </div>

      <div className="container mx-auto px-6 lg:px-12 xl:px-20 mt-24 relative text-center z-10">
        {/* Vertical Category Header */}
        <div className="fixed top-10 left-0 z-30 bg-purple-500 backdrop-blur-lg py-4 h-full shadow-2xl border-r border-white/10 flex flex-col gap-2 justify-center">
          {[...category].map((char, index) => (
            <motion.span
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="text-lg font-bold bg-black bg-clip-text text-transparent uppercase tracking-wide px-2"
            >
              {char}
            </motion.span>
          ))}
        </div>
        {/* <NavigationButtons /> */}
        {/* Render Sections */}
        {Object.keys(groupedVideos).map(
          (type) =>
            groupedVideos[type] && groupedVideos[type].length > 0 && (
              <motion.div
                key={type}
                className="mb-20 p-6"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                viewport={{ once: true }}
              >
                <div className="relative inline-block mb-12">
                  <h3 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent capitalize">
                    {type.replace("-", " ").toUpperCase()}
                  </h3>
                  <div className="relative -bottom-1 transform translate-x-1 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
                </div>
                {renderLayout(type, groupedVideos[type])}
              </motion.div>
            )
        )}

        {/* Video Modal */}
        {selectedVideo && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
              onClick={closeVideo}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              className="fixed inset-0 flex items-center justify-center z-50 p-6 m-auto max-w-5xl max-h-[90vh]"
              initial={{ scale: 0.8, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 50 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <div className="bg-gradient-to-br from-white/95 to-white/90 backdrop-blur-xl rounded-3xl w-[70vw] h-[60vh] overflow-hidden shadow-2xl border border-white/20 mt-auto mb-auto">
                <div className="flex justify-between items-center p-6 border-b border-white/20 bg-gradient-to-r from-purple-500/10 to-pink-500/10">
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    {selectedVideo.title}
                  </h3>
                  <button
                    onClick={closeVideo}
                    className="text-2xl text-gray-600 hover:text-red-500 transition-colors duration-300 p-2 hover:bg-red-50 rounded-full"
                  >
                    ✕
                  </button>
                </div>
                {selectedVideo.embedUrl && (
                  <div className="aspect-video w-full h-full">
                    <iframe
                      src={selectedVideo.embedUrl}
                      width="100%"
                      height="100%"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="border-0"
                      title={selectedVideo.title}
                    ></iframe>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
};

// ✅ VideoCard remains same
const VideoCard = ({ video, aspect, fullWidth, onClick, disableHover = false, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.95 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.6, delay, ease: "easeOut" }}
    whileHover={disableHover ? {} : { scale: 1.05, y: -5 }}
    viewport={{ once: true }}
    className={`relative group ${disableHover ? "cursor-default" : "cursor-pointer"
      } overflow-hidden transform transition-all duration-500 ${fullWidth ? "w-full" : ""} ${aspect}`}
    onClick={onClick || undefined}
  >
    <div
      className={`relative h-full w-full rounded-3xl overflow-hidden ${disableHover
          ? ""
          : "bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg border border-white/20 shadow-2xl group-hover:shadow-purple-500/25 transition-all duration-500"
        }`}
    >
      <div className="absolute inset-0 overflow-hidden rounded-2xl">
        <img
          src={video.thumbnail}
          alt={video.title}
          className={`w-full h-full object-cover transition-transform duration-700 ${disableHover ? "" : "group-hover:scale-110"
            }`}
        />
        {!disableHover && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        )}
      </div>
    </div>
  </motion.div>
);

// unchanged
const ImageCard = ({ image, aspect = "aspect-[4/3]", fullWidth = false, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.95 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.6, delay, ease: "easeOut" }}
    whileHover={{ scale: 1.05, y: -5 }}
    viewport={{ once: true }}
    className={`relative group cursor-pointer overflow-hidden transform transition-all duration-500 ${fullWidth ? "w-full" : ""} ${aspect}`}
  >
    <div className="relative h-full w-full rounded-3xl overflow-hidden bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg border border-white/20 shadow-2xl group-hover:shadow-purple-500/25 transition-all duration-500">
      <div className="absolute inset-0 overflow-hidden rounded-2xl">
        <img
          src={image}
          alt=""
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      </div>
    </div>
  </motion.div>
);

export default Preview;
