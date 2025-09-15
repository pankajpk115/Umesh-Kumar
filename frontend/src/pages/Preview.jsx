import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";

const Preview = () => {
  const { category } = useParams();
  const [groupedVideos, setGroupedVideos] = useState({});
  const [selectedVideo, setSelectedVideo] = useState(null);
  const API_BASE_URL = import.meta.env.PROD
    ? "https://umesh-kumar-backend.onrender.com"
    : 'http://localhost:5000/api';  // Local development

  useEffect(() => {
    const fetchVideos = async () => {
      const res = await fetch(`${API_BASE_URL}/videos`);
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
    };

    fetchVideos();
  }, [category]);

  const openVideo = (video) => setSelectedVideo(video);
  const closeVideo = () => setSelectedVideo(null);

  const renderLayout = (type, items) => {
    const gridAnimations = {
      hidden: { opacity: 0, y: 30 },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.6,
          ease: "easeOut"
        }
      },
    };

    switch (type) {
      case "banner":
        return (
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={gridAnimations}
            viewport={{ once: true }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            {items.map((video, index) => (
              <VideoCard
                key={video.id}
                video={video}
                aspect="aspect-[16/6]"
                onClick={() => openVideo(video)}
                delay={index * 0.1}
              />
            ))}
          </motion.div>
        );

      case "poster":
        return (
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={gridAnimations}
            viewport={{ once: true }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {items.map((video, index) => (
              <VideoCard
                key={video.id}
                video={video}
                aspect="aspect-[9/16]"
                onClick={() => openVideo(video)}
                delay={index * 0.1}
              />
            ))}
          </motion.div>
        );

      case "youtube-banner":
        return (
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={gridAnimations}
            viewport={{ once: true }}
            className="flex flex-col gap-8"
          >
            {items.map((video, index) => (
              <VideoCard
                key={video.id}
                video={video}
                aspect="aspect-[16/4]"
                fullWidth
                onClick={() => openVideo(video)}
                delay={index * 0.1}
              />
            ))}
          </motion.div>
        );

      case "youtube-thumbnail":
      case "video":
        return (
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={gridAnimations}
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8"
          >
            {items.map((video, index) => (
              <VideoCard
                key={video.id}
                video={video}
                aspect="aspect-[16/9]"
                onClick={() => openVideo(video)}
                delay={index * 0.1}
              />
            ))}
          </motion.div>
        );

      case "podcast":
        return (
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={gridAnimations}
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8"
          >
            {items.map((video, index) => (
              <VideoCard
                key={video.id}
                video={video}
                aspect="aspect-[16/9]"
                onClick={() => openVideo(video)}
                delay={index * 0.1}
              />
            ))}
          </motion.div>
        );

      case "3d-animation":
        return (
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={gridAnimations}
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {items.map((video, index) => (
              <VideoCard
                key={video.id}
                video={video}
                aspect="aspect-[16/9]"
                onClick={() => openVideo(video)}
                delay={index * 0.1}
              />
            ))}
          </motion.div>
        );

      case "reel":
        return (
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={gridAnimations}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {items.map((video, index) => (
              <VideoCard
                key={video.id}
                video={video}
                aspect="aspect-[9/16]"
                onClick={() => openVideo(video)}
                delay={index * 0.1}
              />
            ))}
          </motion.div>
        );

      case "3d-modeling": {

        return (
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={gridAnimations}
            viewport={{ once: true }}
            className={
              "grid grid-cols-2 md:grid-cols-4 gap-6"
            }
          >
            {items.map((video, index) => (
              <ImageCard
                key={video.id}
                image={video.imgUrl}
                aspect={"aspect-[9/16]"}
                delay={index * 0.1}
              />
            ))}
          </motion.div>
        );
      }


      default:
        return (
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={gridAnimations}
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8"
          >
            {items.map((video, index) => (
              <VideoCard
                key={video.id}
                video={video}
                aspect="aspect-video"
                onClick={() => openVideo(video)}
                delay={index * 0.1}
              />
            ))}
          </motion.div>
        );
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900 relative overflow-hidden gap-10">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/5 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '4s' }}></div>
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

        {/* Main Content */}
        {[
          "3d-animation",
          "3d-modeling",
          "banner",
          "poster",
          "youtube-banner",
          "youtube-thumbnail",
          "video",
          "reel",
          "podcast"
        ].map(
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
                {/* Section Title */}
                <div className="relative inline-block mb-12">
                  <h3 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent capitalize">
                    {type.replace("-", " ").toLocaleUpperCase()}
                  </h3>
                  <div className="relative -bottom-1 transform translate-x-1 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
                </div>
                {renderLayout(type, groupedVideos[type])}
              </motion.div>
            )
        )}

        {/* Enhanced Modal */}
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
              className="fixed inset-0 flex items-center justify-center z-50 p-6 h-[50%] w-[50%] m-auto"
              initial={{ scale: 0.8, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 50 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <div className="bg-gradient-to-br from-white/95 to-white/90 backdrop-blur-xl rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-white/20">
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
                <div className="aspect-video">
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
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
};

const VideoCard = ({ video, aspect, fullWidth, onClick, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.95 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    transition={{
      duration: 0.6,
      delay: delay,
      ease: "easeOut"
    }}
    whileHover={{
      scale: 1.05,
      y: -5
    }}
    viewport={{ once: true }}
    className={`relative group cursor-pointer overflow-hidden transform transition-all duration-500 ${fullWidth ? "w-full" : ""} ${aspect}`}
    onClick={onClick}
  >
    {/* Main Card */}
    <div className="relative h-full w-full rounded-3xl overflow-hidden bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg border border-white/20 shadow-2xl group-hover:shadow-purple-500/25 transition-all duration-500">

      {/* Video Thumbnail */}
      <div className="absolute inset-0 overflow-hidden rounded-2xl">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      </div>

      {/* Play Button */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
        <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-2xl transform scale-75 group-hover:scale-100 transition-transform duration-500">
          <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
      </div>

      {/* Content Overlay */}
      <div className="absolute inset-0 p-6 flex items-end">
        <div className="w-full transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
          {/* Video Title */}
          <h4 className="text-white text-lg font-bold leading-tight opacity-0 group-hover:opacity-100 transition-opacity duration-500 text-center">
            {video.title}
          </h4>

          {/* Watch Now Button */}
          <div className="opacity-0 group-hover:opacity-100 transition-all duration-500 delay-100 mt-3">
            <div className="inline-flex items-center justify-center w-full text-white/90 hover:text-white transition-colors">
              <span className="text-sm font-medium mr-2">Watch Now</span>
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h1m4 0h1m-6-8h1m4 0h1" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Shine Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
      </div>
    </div>

    {/* Floating Elements */}
    <div className="absolute -top-2 -right-2 w-4 h-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 delay-300 animate-ping"></div>
    <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 delay-400 animate-pulse"></div>
  </motion.div>
);
const ImageCard = ({ image, title, aspect = "aspect-[4/3]", fullWidth = false, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.95 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    transition={{
      duration: 0.6,
      delay: delay,
      ease: "easeOut"
    }}
    whileHover={{
      scale: 1.05,
      y: -5
    }}
    viewport={{ once: true }}
    className={`relative group cursor-pointer overflow-hidden transform transition-all duration-500 ${fullWidth ? "w-full" : ""} ${aspect} `}
  >
    {/* Main Card */}
    <div className="relative h-full w-full rounded-3xl overflow-hidden bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg border border-white/20 shadow-2xl group-hover:shadow-purple-500/25 transition-all duration-500">

      {/* Image Thumbnail */}
      <div className="absolute inset-0 overflow-hidden rounded-2xl">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-fill transition-transform duration-700 group-hover:scale-110 object-cover"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      </div>

      {/* Title Overlay */}
      <div className="absolute inset-0 p-6 flex items-end">
        <div className="w-full transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
          <h4 className="text-white text-lg font-bold leading-tight opacity-0 group-hover:opacity-100 transition-opacity duration-500 text-center">
            {title}
          </h4>
        </div>
      </div>

      {/* Shine Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
      </div>
    </div>

    {/* Floating Elements */}
    <div className="absolute -top-2 -right-2 w-4 h-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 delay-300 animate-ping"></div>
    <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 delay-400 animate-pulse"></div>
  </motion.div>
);

export default Preview;