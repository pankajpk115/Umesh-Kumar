import React, { useEffect, useState } from 'react';

const Preloader = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (!isLoading) {
    return null;
  }

  return (
    <div className="preloader fixed top-0 left-0 z-50 w-full h-full bg-white text-center transition-all ease-out duration-500">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border border-black/20 border-t-black border-b-black rounded-full animate-spin"></div>
          <p className="font-poppins text-sm text-black tracking-wider uppercase">Loading...</p>
        </div>
      </div>
    </div>
  );
};

export default Preloader;