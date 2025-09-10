import React from 'react';
import { Link } from 'react-router-dom';

const BlogPage = () => {
  const blogPosts = [
    { category: "Health", title: "Self care & being free" },
    { category: "Foods", title: "My Favourite Drinks" },
    { category: "Tips & Tricks", title: "Taking Good Portraits" },
    { category: "Lifestyle", title: "Morning Routine" }
  ];

  return (
    <div className="container mx-auto px-8 lg:px-10 xl:px-14 mt-14 lg:mt-20">
      <div className="pt-16 pb-10 text-center">
        <h1 className="font-medium text-5xl lg:text-6xl xl:text-7xl font-lora">Latest Blog Posts</h1>
      </div>

      {/* Blog Posts */}
      {blogPosts.map((post, index) => (
        <div
          key={index}
          className={`p-8 md:p-10 lg:p-14 border-b border-black ${index % 2 === 0 ? "border-r" : "border-l"}`}
        >
          <div>
            <ul className="text-sm font-poppins font-medium uppercase tracking-wider text-black/80 space-x-3 mb-3">
              <li className="list-none inline-block">Nov 4</li>
              <li className="list-none inline-block">{post.category}</li>
            </ul>
            <h2 className="font-medium text-4xl lg:text-5xl font-lora mb-3">
              <Link to="/blog-single" className="hover:text-black/70 transition duration-200">{post.title}</Link>
            </h2>
            <p className="text-black/60 leading-8 text-lg mb-1">
              Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore
              et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris...
            </p>
          </div>
          <Link
            className="inline-block px-7 py-3 border-dashed border border-black rounded-full font-lora font-medium 
                      mt-6 transition linear duration-100 hover:bg-black hover:text-white"
            to="/blog-single"
          >
            Read More
          </Link>
        </div>
      ))}
    </div>
  );
};

export default BlogPage;