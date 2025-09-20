import React from 'react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Link } from 'react-router-dom';

const HomePage = () => {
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
            I am a professional motion graphic designer with <span className="text-purple-300 font-semibold">4+ years</span> 
            of experience in advertisement and computer-aided design. Proven ability to transform 
            client ideas into beautiful, functional visual solutions.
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

        {/* Experience */}
        <div>
          <h2 className="text-5xl font-lora font-semibold text-center mb-10 bg-gradient-to-r from-blue-400 to-purple-300 bg-clip-text text-transparent">
            Experience
          </h2>
          {[
            { year: 'Oct 2023 – Current', title: 'Sr. Mo-graphic Artist @Content Studio', desc: 'Full-service film, video and media production organisation.' },
            { year: 'Jul 2022 – Sep 2023', title: 'Mo-graphic Artist @Essence Studios', desc: 'Explainer video production company. Worked under Divine Tales channel.' },
            { year: 'Mar 2021 – Dec 2021', title: 'Video Editor @Ink Digital', desc: 'Digital marketing company with expertise in digital marketing.' },
          ].map((exp, idx) => (
            <div
              key={idx}
              className="p-6 bg-white/5 hover:bg-white/10 backdrop-blur rounded-xl transition duration-300 mb-6 shadow-md"
            >
              <h6 className="font-poppins font-medium text-sm tracking-wider mb-2 text-purple-300">{exp.year}</h6>
              <h3 className="text-xl font-lora font-semibold mb-2 text-white">{exp.title}</h3>
              <p className="text-white/70 leading-relaxed">{exp.desc}</p>
            </div>
          ))}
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
