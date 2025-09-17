import React, { useEffect, useState } from "react";

const Preloader = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (!isLoading) return null;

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
          Loading...
        </p>
      </div>
    </div>
  );
};

export default Preloader;
