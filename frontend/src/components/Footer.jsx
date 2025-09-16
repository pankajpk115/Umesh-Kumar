import React from "react";
import { FaArtstation, FaInstagram, FaLinkedinIn, FaTwitter } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-gradient-to-t from-white-900 via-purple-500/50 to-purple-300 backdrop-blur-lg border-t border-white/20 shadow-lg shadow-black/5">
      <div className="container mx-auto px-10 md:px-10">
        <div className="md:flex justify-between items-center pb-7 pt-12">
          {/* Left Side */}
          <div className="text-center md:text-right">
            <p className="text-black/60">
              &copy; {new Date().getFullYear()} FlaTheme, All Rights Reserved.
            </p>
          </div>

          {/* Center Social Links */}
          <div className="flex justify-center gap-6 my-4 md:my-0 ">
            {[
              { icon: <FaArtstation />, link: "https://www.artstation.com/umeshkumar47" },
              { icon: <FaInstagram />, link: "https://www.instagram.com/umeshkumar_69/?hl=da" },
              { icon: <FaLinkedinIn />, link: "https://www.linkedin.com/in/umesh-kumar-72204b1b4/" },
            ].map((item, idx) => (
              <a
                key={idx}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative w-10 h-10 flex items-center justify-center rounded-full bg-purple-900/50 hover:bg-gradient-to-r hover:from-purple-500/20 hover:to-pink-500/20 border border-white/20 hover:border-purple-400/30 text-white/60 hover:text-white transition-all duration-300 transform hover:scale-110"
              >
                {item.icon}
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500/0 to-pink-500/0 group-hover:from-purple-500/10 group-hover:to-pink-500/10 transition-all duration-300"></div>
              </a>
            ))}
          </div>

          {/* Right Side */}
          <div className="text-center md:text-right pt-2 md:pt-0">
            <div
              className="scrolltotop inline-block cursor-pointer uppercase font-poppins font-medium tracking-wider text-sm relative
              group"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <span className="relative z-10">Back to Top</span>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 to-pink-500/0 rounded-full group-hover:from-purple-500/10 group-hover:to-pink-500/10 transition-all duration-300"></div>
              <div className="hidden lg:block absolute -bottom-0.5 left-1/2 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-full transition-all duration-300"></div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
