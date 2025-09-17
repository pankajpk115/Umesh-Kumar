import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Link } from 'react-router-dom';

const HomePage = () => {

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900 text-white px-8 lg:px-10 xl:px-14 mt-14 lg:mt-20">

      {/* Hero section */}
      <div className="xl:flex py-12">
        <div className="w-full xl:w-3/4">
          <div>
            <h1 className="font-medium text-5xl lg:text-6xl xl:text-7xl font-lora mb-3 text-white">Hi! I'm Umesh Kumar.</h1>
            <h1 className="font-normal text-4xl lg:text-5xl xl:text-6xl font-lora leading-tight italic text-white/80">A professional Motion Graphic Artist.</h1>
          </div>
        </div>

        <div className="w-full block space-y-5 md:flex md:space-y-0 xl:block xl:w-1/4 xl:space-y-6 xl:text-right pt-6 xl:pt-0">
          <div className="w-full md:w-1/3 xl:w-full">
            <h2 className="text-4xl font-lora font-medium text-white">30,000+</h2>
            <p className="text-white/70">Hours of Experience</p>
          </div>
          <div className="w-full md:w-1/3 xl:w-full">
            <h2 className="text-4xl font-lora font-medium text-white">100+</h2>
            <p className="text-white/70">Projects Done</p>
          </div>
          <div className="w-full md:w-1/3 xl:w-full">
            <h2 className="text-4xl font-lora font-medium text-white">4,000+</h2>
            <p className="text-white/70">Happy Clients</p>
          </div>
        </div>
      </div>

      {/* Portfolio section */}
      {/* <div className="grid lg:grid-cols-2 gap-10 lg:gap-14">
        {[1, 2, 3, 4].map((item) => (
          <div key={item}>
            <Link to="/portfolio-single">
              <div className="overflow-hidden rounded-xl">
                <img className="hover:scale-105 transition duration-500 ease-custom rounded-xl" src="/assets/images/portfolio.png" alt="" />
              </div>
              <div className="flex justify-between pt-2 lg:hidden">
                <h4 className="text-xl font-lora font-semibold text-white">Project Title {item}</h4>
                <span className="text-white/70">Category</span>
              </div>
            </Link>
          </div>
        ))}
      </div> */}

      <div className="text-center mt-6">
        <Link to="/portfolio" className="inline-block px-7 py-3 border-dashed border border-white/50 rounded-full font-lora font-medium mt-6 transition duration-200 hover:bg-white/10 hover:text-white">
          View All Works
        </Link>
      </div>

      {/* Services section */}
      <div className="py-16 grid md:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-14">
        {[
          { num: '01.', icon: 'brush', title: 'UI & UX Design', desc: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.' },
          { num: '02.', icon: 'bar-chart', title: 'Social Marketing', desc: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.' },
          { num: '03.', icon: 'star', title: 'Branding', desc: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.' },
          { num: '04.', icon: 'paint-bucket', title: 'Graphic Design', desc: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.' },
          { num: '05.', icon: 'pen', title: 'Copywriting', desc: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.' },
          { num: '06.', icon: 'chat-dots', title: 'Consulting', desc: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.' },
        ].map((service, idx) => (
          <div key={idx}>
            <h6 className="mb-4 font-poppins font-medium text-sm tracking-wider text-white/70">{service.num}</h6>
            <div className="flex items-center space-x-4 mb-4">
              <div className="text-4xl text-white/50">
                <i className={`bi bi-${service.icon}`}></i>
              </div>
              <h3 className="text-3xl xl:text-4xl font-lora font-medium italic text-white">{service.title}</h3>
            </div>
            <p className="text-white/70 leading-7">{service.desc}</p>
          </div>
        ))}
      </div>

      {/* Clients section */}
      <div className="pb-16 my-4">
        <div className="relative">
          <div className="px-16 overflow-hidden">
            <Swiper
              spaceBetween={30}
              slidesPerView={4}
              loop={true}
              autoplay={{ delay: 2500, disableOnInteraction: false }}
              breakpoints={{
                640: { slidesPerView: 2 },
                768: { slidesPerView: 3 },
                1024: { slidesPerView: 4 },
              }}
            >
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <SwiperSlide key={item}>
                  <div className="opacity-50 hover:opacity-100 transition ease-out duration-100">
                    <a href="#">
                      <img className="w-full" src="/assets/images/client-logo.png" alt="" />
                    </a>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </div>

      {/* Resume section */}
      <div className="grid xl:grid-cols-2 gap-10 lg:gap-14">
        <div>
          <h2 className="text-5xl font-lora font-medium text-center mb-6 text-white">Education</h2>
          {[
            { year: '2020 - 2022', title: 'MAAC-ADIDG(Advance Program in Interactive Design and Games)', desc: 'Lorem ipsum dolor sit amet, consectetur adipisicing elit.' },
            { year: '2019 - 2020', title: 'Senior Secondary School', desc: 'Lorem ipsum dolor sit amet, consectetur adipisicing elit.' },
            { year: '2017 - 2018', title: 'Higher Secondary School', desc: 'Lorem ipsum dolor sit amet, consectetur adipisicing elit.' },
          ].map((edu, idx) => (
            <div key={idx} className={`p-7 border-b border-white/30 ${idx % 2 === 0 ? 'border-r' : 'border-l'}`}>
              <h6 className="font-poppins font-medium text-sm tracking-wider mb-2 text-white/70">{edu.year}</h6>
              <h3 className="text-2xl font-lora font-semibold mb-2 text-white">{edu.title}</h3>
              <p className="text-white/70 leading-7">{edu.desc}</p>
            </div>
          ))}
        </div>

        <div>
          <h2 className="text-5xl font-lora font-medium text-center mb-6 text-white">Experience</h2>
          {[
            { year: 'Oct-2023 - Current', title: 'Sr. Mo-graphic Artist @Content-Studio', desc: 'Content Studio is a video and media production organisation. I manage multiple client projects.' },
            { year: 'Jul-2022 - Sept-2023', title: 'Mo-graphic Artist', desc: 'Essence Studio is an explainer video production organisation.' },
            { year: 'Mar-2021 - Dec-2021', title: 'Video Editor @Ink-Digital', desc: 'Ink Digital is a digital marketing company that has expertise in marketing.' },
          ].map((exp, idx) => (
            <div key={idx} className={`p-7 border-b border-white/30 ${idx % 2 === 0 ? 'border-l' : 'border-r'}`}>
              <h6 className="font-poppins font-medium text-sm tracking-wider mb-2 text-white/70">{exp.year}</h6>
              <h3 className="text-2xl font-lora font-semibold mb-2 text-white">{exp.title}</h3>
              <p className="text-white/70 leading-7">{exp.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Info */}
      <div className="py-16 text-center">
        <Link to="/contact" className="inline-block px-7 py-3 border-dashed border border-white/50 rounded-full font-lora font-medium mt-6 transition duration-200 hover:bg-white/10 hover:text-white">
          Let's Talk
        </Link>
        <Link
          to="/assets/Umesh_Resume.pdf"
          download="Umesh_Resume.pdf"
          target="_blank"
          className="inline-block px-7 py-3 border-dashed border border-white/50 rounded-full 
               font-lora font-medium mt-6 transition duration-200 hover:bg-white/10 hover:text-white"
        >
          Download Resume
        </Link>
      </div>

    </div>
  );
};

export default HomePage;
