import React from 'react';
import { BsArrowsFullscreen, BsPlay } from "react-icons/bs";
import { Link } from 'react-router-dom';

const PortfolioSinglePage = () => {
  return (
    <div className="container mx-auto px-8 lg:px-10 xl:px-14 mt-14 lg:mt-20">
      {/* Project Title */}
      <div className="pt-16 pb-12 text-center">
        <h1 className="font-medium text-5xl lg:text-6xl xl:text-7xl font-lora">Motion Graphics Project</h1>
      </div>
      {/* end Project Title */}

      {/* Project Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-0 md:gap-10 xl:gap-12">
        <div className="p-8 border-r border-b border-black">
          <h5 className="font-lora font-semibold text-xl mb-1">Services:</h5>
          <p className="text-black/60">Motion Graphics</p>
        </div>
        <div className="p-8 border-l border-b md:border-l-0 md:border-r border-black">
          <h5 className="font-lora font-semibold text-xl mb-1">Client:</h5>
          <p className="text-black/60">Content Studio</p>
        </div>
        <div className="p-8 border-r border-b md:border-r-0 md:border-l border-black">
          <h5 className="font-lora font-semibold text-xl mb-1">Project Link:</h5>
          <p className="text-black/60">
            <a className="inline-block relative text-black lg:before:content-[''] lg:before:absolute lg:before:bottom-0 lg:before:left-0 lg:before:right-0 lg:before:h-px lg:before:bg-black lg:hover:before:w-full lg:before:animate-lineOut lg:hover:before:animate-lineIn" href="#">
              www.example.com
            </a>
          </p>
        </div>
        <div className="p-8 border-l border-b border-black">
          <h5 className="font-lora font-semibold text-xl mb-1">Duration:</h5>
          <p className="text-black/60">120 Hours</p>
        </div>
      </div>
      {/* end Project Info */}

      {/* Project Description */}
      <div className="pt-10">
        <p className="text-3xl leading-normal text-black/60 mb-8">
          This motion graphics project showcases my expertise in creating engaging visual content that communicates complex ideas through dynamic animations and compelling storytelling.
        </p>
        <p className="text-lg leading-8 text-black/60 mb-6">
          The project involved conceptualizing, designing, and animating various elements to create a cohesive visual narrative. Using industry-standard tools and techniques, I developed custom animations that align with the client's brand identity and messaging objectives.
        </p>
        <p className="text-lg leading-8 text-black/60">
          Key features include fluid transitions, typography animations, and carefully crafted visual effects that enhance the overall viewing experience while maintaining professional quality standards.
        </p>
      </div>
      {/* end Project Description */}

      {/* Project Images */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14 pt-12">
        <div>
          <img src="https://via.placeholder.com/600x400?text=Project+Image+1" alt="Project showcase" />
        </div>
        <div>
          <img src="https://via.placeholder.com/600x400?text=Project+Image+2" alt="Project showcase" />
        </div>
        <div className="group cursor-pointer">
          <div className="relative overflow-hidden">
            <img className="group-hover:scale-105 transition duration-500 ease-custom" src="https://via.placeholder.com/600x400?text=Project+Image+3" alt="Project showcase" />
            <div className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 justify-center items-center flex w-[60px] h-[60px] rounded-full backdrop-blur bg-black/20 text-white">
              <BsArrowsFullscreen />
            </div>
          </div>
        </div>
        <div className="group cursor-pointer">
          <div className="relative overflow-hidden">
            <img className="group-hover:scale-105 transition duration-500 ease-custom" src="https://via.placeholder.com/600x400?text=Video+Demo" alt="Project video" />
            <div className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 justify-center items-center flex w-[60px] h-[60px] rounded-full backdrop-blur bg-black/20 text-white text-lg">
              <BsPlay />
            </div>
          </div>
        </div>
      </div>
      {/* end Project Images */}

      {/* Prev/Next Projects */}
      <div className="pt-2 lg:pt-6 flex justify-between">
        <div>
          <Link className="inline-block px-7 py-3 border-dashed border border-black rounded-full font-lora font-medium mt-6 transition linear duration-100 hover:bg-black hover:text-white" to="/portfolio">Prev Project</Link>
        </div>
        <div>
          <Link className="inline-block px-7 py-3 border-dashed border border-black rounded-full font-lora font-medium mt-6 transition linear duration-100 hover:bg-black hover:text-white" to="/portfolio">Next Project</Link>
        </div>
      </div>
      {/* end Prev/Next Projects */}
    </div>
  );
};

export default PortfolioSinglePage;