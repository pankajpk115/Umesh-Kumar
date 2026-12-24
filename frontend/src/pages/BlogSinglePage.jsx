import React from "react";
import { BsArrowsFullscreen, BsPlay } from "react-icons/bs";
import { Link } from "react-router-dom";

const BlogSinglePage = () => {
  return (
    <div className="container mx-auto px-8 lg:px-10 xl:px-14 mt-14 lg:mt-20">
      {/* Blog Title */}
      <div className="pt-16 pb-12 text-center">
        <h1 className="font-medium text-5xl lg:text-6xl xl:text-7xl font-lora">
          Self Care & Being Free
        </h1>
      </div>
      {/* end Blog Title */}

      {/* Blog Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-0 md:gap-10 xl:gap-12">
        <div className="p-8 border-r border-b border-black">
          <h5 className="font-lora font-semibold text-xl mb-1">Category:</h5>
          <p className="text-black/60">Health</p>
        </div>

        <div className="p-8 border-l border-b md:border-l-0 md:border-r border-black">
          <h5 className="font-lora font-semibold text-xl mb-1">Posted by:</h5>
          <p className="text-black/60">Umesh Kumar</p>
        </div>

        <div className="p-8 border-r border-b md:border-r-0 md:border-l border-black">
          <h5 className="font-lora font-semibold text-xl mb-1">Tags</h5>
          <ul className="space-x-2">
            <li className="list-none inline-block">#Health</li>
            <li className="list-none inline-block">#Lifestyle</li>
            <li className="list-none inline-block">#SelfCare</li>
          </ul>
        </div>

        <div className="p-8 border-l border-b border-black">
          <h5 className="font-lora font-semibold text-xl mb-1">Posted on:</h5>
          <p className="text-black/60">Nov 4, 2024</p>
        </div>
      </div>
      {/* end Blog Info */}

      {/* Blog Description */}
      <div className="pt-10">
        <p className="text-3xl leading-normal text-black/60 mb-8">
          Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do
          eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad
          minim veniam, quis nostrud exercitation ullamco laboris nisi ut
          aliquip ex ea commodo consequat.
        </p>
        <p className="text-lg leading-8 text-black/60 mb-6">
          Sed ut perspiciatis unde omnis iste natus error sit voluptatem
          accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae
          ab illo inventore veritatis et quasi architecto beatae vitae dicta
          sunt explicabo.
        </p>
        <p className="text-lg leading-8 text-black/60">
          Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet,
          consectetur, adipisci velit.
        </p>
      </div>
      {/* end Blog Description */}

      {/* Blog Images */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14 pt-12">
        <div>
          <img
            src="https://via.placeholder.com/600x400?text=Blog+Image+1"
            alt="Blog content"
          />
        </div>
        <div>
          <img
            src="https://via.placeholder.com/600x400?text=Blog+Image+2"
            alt="Blog content"
          />
        </div>
        <div className="group cursor-pointer">
          <div className="relative overflow-hidden">
            <img
              className="group-hover:scale-105 transition duration-500 ease-custom"
              src="https://via.placeholder.com/600x400?text=Blog+Image+3"
              alt="Blog content"
            />
            <div className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 justify-center items-center flex w-[60px] h-[60px] rounded-full backdrop-blur bg-black/20 text-white">
              <BsArrowsFullscreen />
            </div>
          </div>
        </div>
        <div className="group cursor-pointer">
          <div className="relative overflow-hidden">
            <img
              className="group-hover:scale-105 transition duration-500 ease-custom"
              src="https://via.placeholder.com/600x400?text=Video+Thumbnail"
              alt="Video content"
            />
            <div className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 justify-center items-center flex w-[60px] h-[60px] rounded-full backdrop-blur bg-black/20 text-white text-lg">
              <BsPlay />
            </div>
          </div>
        </div>
      </div>
      {/* end Blog Images */}

      {/* Prev/Next Posts */}
      <div className="pt-2 lg:pt-6 flex justify-between">
        <div>
          <Link
            className="inline-block px-7 py-3 border-dashed border border-black rounded-full font-lora font-medium mt-6 transition linear duration-100 hover:bg-black hover:text-white"
            to="/blog"
          >
            Prev Post
          </Link>
        </div>
        <div>
          <Link
            className="inline-block px-7 py-3 border-dashed border border-black rounded-full font-lora font-medium mt-6 transition linear duration-100 hover:bg-black hover:text-white"
            to="/blog"
          >
            Next Post
          </Link>
        </div>
      </div>
      {/* end Prev/Next Posts */}
    </div>
  );
};

export default BlogSinglePage;
