import React, { useState } from 'react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Link } from 'react-router-dom';

const HomePage = () => {
  const experiences = [
    {
      year: 'Oct 2023 – Current',
      title: 'Sr. Mo-graphic Artist @Content Studio',
      desc: `Content Studio is a full-service film, video and media production company that helps tell your story in the most emphatic way possible. As a Senior Motion Graphic Artist, I lead the creation of engaging 2D motion graphics videos, combining raw footage with graphic elements to deliver cohesive and compelling visual stories. My role also includes graphic design tasks, collaborating directly with clients through calls and meetings to align creative direction with project goals. Additionally, I review and provide feedback on the work of junior team members, ensuring high-quality output and maintaining consistency across projects. Proficient in industry-standard software such as After Effects, Premiere Pro, and Photoshop, I balance creative leadership with hands-on production to meet tight deadlines and exceed client expectations.`
    },
    {
      year: 'Jul 2022 – Sep 2023',
      title: 'Mo-graphic Artist @Essence Studios',
      desc: `Essence studios is an explainer video production company. As a Video Editor and Motion Graphics Artist, I specialize in creating engaging, dynamic content designed to capture audience attention across various platforms. My expertise spans short-form videos (Reels), long-form content (Podcasts, talking head videos), and graphic design elements to enhance visual storytelling. Proficient in industry-standard tools such as Adobe Premiere Pro, After Effects, and Photoshop, I focus on delivering high-impact videos with a polished, professional aesthetic tailored to each project's needs.`
    },
    {
      year: 'Mar 2021 – Dec 2021',
      title: 'Video Editor @Ink Digital',
      desc: `Inks Digital is a marketing company. As a Graphic Artist, my primary role involved creating clean, high-quality PNG cutouts from images, ensuring precise and detailed results for various design applications. Additionally, I contributed to rotoscoping tasks, focusing on accurate object isolation and smooth integration into visual projects. This work required strong attention to detail, consistency, and proficiency in tools like Photoshop and After Effects to meet project deadlines and quality standards.`
    },
  ];

  const [expandedIndex, setExpandedIndex] = useState(null);

  const toggleExpand = (idx) => {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900 text-white px-8 lg:px-10 xl:px-14 mt-14 lg:mt-20">

      {/* Hero section */}
      <div className="xl:flex py-16 items-center">
        <div className="w-full xl:w-3/4 space-y-6">
          <h1 className="font-bold text-5xl lg:text-6xl xl:text-7xl font-lora bg-gradient-to-r from-pink-400 via-purple-300 to-blue-400 bg-clip-text text-transparent drop-shadow-lg">
            Hi! I'm Umesh Kumar.
          </h1>
          <h2 className="font-light text-3xl lg:text-4xl xl:text-5xl font-lora italic text-white/80">
            A Professional Motion Graphic Artist
          </h2>
          <p className="mt-4 text-lg text-white/70 max-w-2xl leading-relaxed">
            I am a professional motion graphic designer with <span className="text-purple-300 font-semibold">4+ years </span>
            of experience creating dynamic and engaging visuals across motion graphics, video editing, graphic design, 3D animation, 
            and 3D modeling. I’ve had the opportunity to work on a variety of creative projects, combining technical skills with a 
            strong artistic eye to bring ideas to life. <br />
            Beyond the creative work, I have hands-on experience handling client communication—from leading client calls to gathering 
            feedback and turning it into actionable results. I also manage a small team, where I mentor junior artists, review their work, 
            and help guide projects to ensure everything meets high standards and aligns with client goals. <br />
            I’m passionate about staying on top of new trends, tools, and techniques, always looking for ways to push creative boundaries 
            and deliver fresh, impactful work.
          </p>
        </div>

        <div className="w-full mt-10 xl:mt-0 xl:w-1/4 flex xl:block justify-around text-center space-y-6 xl:space-y-8">
          {[
            { num: "4+", label: "Years of Experience" },
            { num: "100+", label: "Projects Done" },
            { num: "100+", label: "Happy Clients" },
          ].map((stat, i) => (
            <div
              key={i}
              className="p-6 bg-white/10 backdrop-blur-md rounded-2xl shadow-lg hover:scale-105 transition-transform"
            >
              <h2 className="text-4xl font-bold font-lora text-purple-300 drop-shadow">{stat.num}</h2>
              <p className="text-white/70 mt-2">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Resume section */}
      <div className="grid xl:grid-cols-2 gap-10 lg:gap-14 mt-12">
        {/* Education */}
        <div>
          <h2 className="text-5xl font-lora font-semibold text-center mb-10 bg-gradient-to-r from-purple-300 to-pink-400 bg-clip-text text-transparent">
            Education
          </h2>
          {[
            { year: 'Oct 2020 - Oct 2022', title: 'MAAC – ADIDG (Advanced Program in Interactive Design & Games)', desc: 'Completed advanced training in design and games.' },
            { year: 'Apr - Jun 2020', title: 'Senior Secondary School (Commerce)', desc: 'Global Public School' },
            { year: 'Apr - Jun 2018', title: 'Secondary School Certificate (10th)', desc: 'Global Public School' },
          ].map((edu, idx) => (
            <div
              key={idx}
              className="p-6 bg-white/5 hover:bg-white/10 backdrop-blur rounded-xl transition duration-300 mb-6 shadow-md"
            >
              <h6 className="font-poppins font-medium text-sm tracking-wider mb-2 text-purple-300">{edu.year}</h6>
              <h3 className="text-xl font-lora font-semibold mb-2 text-white">{edu.title}</h3>
              <p className="text-white/70 leading-relaxed">{edu.desc}</p>
            </div>
          ))}
        </div>

        {/* Experience with See More */}
        <div>
          <h2 className="text-5xl font-lora font-semibold text-center mb-10 bg-gradient-to-r from-blue-400 to-purple-300 bg-clip-text text-transparent">
            Experience
          </h2>
          {experiences.map((exp, idx) => {
            const isExpanded = expandedIndex === idx;
            const previewText = exp.desc.slice(0, 50);

            return (
              <div
                key={idx}
                className="p-6 bg-white/5 hover:bg-white/10 backdrop-blur rounded-xl transition duration-300 mb-6 shadow-md"
              >
                <h6 className="font-poppins font-medium text-sm tracking-wider mb-2 text-purple-300">{exp.year}</h6>
                <h3 className="text-xl font-lora font-semibold mb-2 text-white">{exp.title}</h3>
                <p className="text-white/70 leading-relaxed">
                  {isExpanded ? exp.desc : `${previewText}...`}
                  <button
                    onClick={() => toggleExpand(idx)}
                    className="text-purple-300 hover:text-purple-100 underline text-sm font-medium"
                  >
                    {isExpanded ? "See Less" : "See More"}
                  </button>
                </p>

              </div>
            );
          })}
        </div>
      </div>

      {/* Skills */}
      <h1 className="pt-20 text-4xl font-lora text-center font-bold tracking-wide bg-gradient-to-r from-pink-400 to-purple-300 bg-clip-text text-transparent underline decoration-purple-400/50">
        Skills
      </h1>
      <div className="py-16 grid md:grid-cols-2 lg:grid-cols-3 gap-8 text-center">
        {[
          "After Effects",
          "Premiere Pro",
          "Photoshop",
          "3D Scene/Animation",
          "Camera Handling",
          "Communication",
        ].map((skill, i) => (
          <div
            key={i}
            className="p-6 bg-white/5 backdrop-blur rounded-xl shadow-lg hover:scale-105 hover:bg-white/10 transition"
          >
            <h3 className="text-xl font-lora font-semibold text-white">{skill}</h3>
          </div>
        ))}
      </div>

      {/* Contact Info */}
      <div className="py-20 text-center">
        <Link
          to="/contact"
          className="inline-block px-7 py-3 border border-purple-400/50 rounded-full font-lora font-medium mt-6 transition duration-300 hover:bg-purple-500/20 hover:shadow-lg hover:scale-105"
        >
          Let's Connect
        </Link>
        <Link
          to="/assets/Umesh_Resume.pdf"
          download="Umesh_Resume.pdf"
          target="_blank"
          className="inline-block px-7 py-3 ml-4 border border-blue-400/50 rounded-full font-lora font-medium mt-6 transition duration-300 hover:bg-blue-500/20 hover:shadow-lg hover:scale-105"
        >
          Download Resume
        </Link>
      </div>
    </div>
  );
};

export default HomePage;
