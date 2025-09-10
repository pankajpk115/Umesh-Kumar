import React from "react";

// Wrapper Card (acts as PortfolioCard)
export const PortfolioCard = ({ children, className = "", onClick, project }) => {
  return (
    <div
      onClick={onClick}
      className={`relative group block rounded-xl shadow-lg bg-white hover:shadow-2xl 
                  transition transform hover:scale-105 overflow-hidden cursor-pointer ${className}`}
    >
      {children}
      
      {/* Project metadata overlay */}
      {project && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          <h4 className="text-white font-semibold text-lg">{project.title}</h4>
          <p className="text-white/80 text-sm">{project.category}</p>
          {project.skills && (
            <div className="mt-2 flex flex-wrap gap-1">
              {project.skills.slice(0, 3).map((skill, index) => (
                <span key={index} className="text-xs bg-white/20 text-white px-2 py-1 rounded">
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Card Content (image + overlay)
export const CardContent = ({ image, title, category, project }) => {
  return (
    <>
      {/* Image */}
      <div className="h-[83vh] w-[20vw] sm:h-[60vh] sm:w-full overflow-hidden rounded-lg">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
          loading="lazy"
        />
      </div>

      {/* Hover Overlay */}
      <div
        className="absolute inset-0 bg-black bg-opacity-60 flex flex-col items-center justify-center 
                   text-white opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg"
      >
        <h4 className="text-2xl font-bold mb-2">{title}</h4>
        <span className="text-sm uppercase tracking-wider">{category}</span>
        
        {/* Additional project info on hover */}
        {project && project.description && (
          <p className="text-xs text-center mt-4 px-4 max-w-xs opacity-80">
            {project.description.substring(0, 100)}...
          </p>
        )}
      </div>
    </>
  );
};