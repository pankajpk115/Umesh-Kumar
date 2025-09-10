import React from "react";

// Main Card wrapper
export const Card = ({ children, className = "" }) => {
  return (
    <div
      className={`
        bg-gradient-to-br from-gray-50 to-white
        shadow-lg hover:shadow-2xl
        rounded-2xl border border-gray-200
        transition-all duration-300 ease-in-out
        transform hover:-translate-y-1
        ${className}   /* 👈 margin can be passed when using Card */
      `}
    >
      {children}
    </div>
  );
};

// Card content
export const CardContent = ({ children, className = "" }) => {
  return (
    <div
      className={`
        p-6 md:p-8 
        text-gray-700
        ${className}
      `}
    >
      {children}
    </div>
  );
};
