import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const handleNavLinkClick = () => {
    setMenuOpen(false);
  };

  const isActiveLink = (path) => location.pathname === path;

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Portfolio', path: '/portfolio' },
    { name: 'Hire-Me', path: '/contact' },
  ];

  return (
    <nav className="fixed top-0 left-0 w-full h-20 bg-purple-500 z-30">
      <div className="container mx-auto w-full h-20 flex items-center justify-between px-8 lg:px-10 xl:px-14">
        {/* Logo */}
        <div className="uppercase font-bold tracking-[3px] font-poppins text-2xl">
          <Link 
            to="/" 
            onClick={handleNavLinkClick}
            className="relative group"
          >
            <span className="bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent hover:from-purple-300 hover:to-pink-300 transition-all duration-300">
              Umesh
            </span>
            <span className="text-white/60 group-hover:text-purple-300 transition-colors duration-300">.</span>
            <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-full transition-all duration-300"></div>
          </Link>
        </div>
        
        {/* Navigation */}
        <div className={`header-nav ${menuOpen ? 'block' : 'hidden'} lg:inline-block`}>
          <ul className="font-lora font-medium text-center z-10 absolute w-full py-6 space-y-4 
            top-[calc(100%)]  /* starts right below header */
            backdrop-blur-xl border-t border-white/10 left-0 
            lg:static lg:bg-transparent lg:py-0 lg:space-y-0 lg:align-middle lg:space-x-8 lg:text-[17px]">
            {navItems.map((item, idx) => (
              <li key={idx} className="list-none block w-full lg:inline-block lg:w-auto">
                <Link
                  to={item.path}
                  onClick={handleNavLinkClick}
                  className={`relative group transition-all duration-300 inline-block px-4 py-2 rounded-full hover:bg-white/10
                    ${isActiveLink(item.path) 
                      ? 'text-white font-semibold bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-400/30' 
                      : 'text-white/80 hover:text-white'
                    }`}
                >
                  <span className="relative z-10">{item.name}</span>
                  
                  {/* Active indicator */}
                  {isActiveLink(item.path) && (
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full animate-pulse"></div>
                  )}
                  
                  {/* Hover effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 to-pink-500/0 group-hover:from-purple-500/10 group-hover:to-pink-500/10 rounded-full transition-all duration-300"></div>
                  
                  {/* Bottom line for desktop */}
                  <div className="hidden lg:block absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-full transition-all duration-300"></div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        
        {/* Social Links */}
        <ul className="space-x-4 hidden lg:flex">
          {[{name:'instagram', url:"https://www.instagram.com/umeshkumar_69"}, 
          {name:'globe', url:"https://www.artstation.com/umeshkumar47"}, 
          {name:'linkedin', url:"https://www.linkedin.com/in/umesh-kumar-72204b1b4/"}].map((icon, idx) => (
            <li key={idx} className="list-none inline-block">
              <a 
                href={icon.url}
                target='_blank'
                rel="noopener noreferrer"
                className="group relative w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-gradient-to-r hover:from-purple-500/20 hover:to-pink-500/20 border border-white/20 hover:border-purple-400/30 text-white/60 hover:text-white transition-all duration-300 transform hover:scale-110"
              >
                <i className={`bi bi-${icon.name} text-lg`}></i>
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500/0 to-pink-500/0 group-hover:from-purple-500/10 group-hover:to-pink-500/10 transition-all duration-300"></div>
              </a>
            </li>
          ))}
        </ul>
        
        {/* Mobile Nav Toggle */}
        <button 
          onClick={() => setMenuOpen(!menuOpen)} 
          className="group mobile-nav-toggle inline-block lg:hidden w-[30px] h-[26px] relative focus:outline-none p-1"
          aria-label="Toggle navigation menu"
        >
          <div className="absolute inset-0 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20 group-hover:bg-gradient-to-r group-hover:from-purple-500/20 group-hover:to-pink-500/20 group-hover:border-purple-400/30 transition-all duration-300"></div>
          
          <span className={`block absolute h-0.5 w-4 bg-gradient-to-r from-white to-purple-200 transition-all duration-300 left-1/2 transform -translate-x-1/2 ${
            menuOpen ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-2'
          }`}></span>
          <span className={`block absolute h-0.5 w-4 bg-gradient-to-r from-white to-purple-200 transition-all duration-300 left-1/2 transform -translate-x-1/2 ${
            menuOpen ? 'opacity-0' : 'top-1/2 -translate-y-1/2'
          }`}></span>
          <span className={`block absolute h-0.5 w-4 bg-gradient-to-r from-white to-purple-200 transition-all duration-300 left-1/2 transform -translate-x-1/2 ${
            menuOpen ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-2'
          }`}></span>
        </button>
      </div>
    </nav>
  );
};

export default Header;
