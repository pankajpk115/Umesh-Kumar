import React, { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Cursor from "./components/Cursor";
import Preloader from "./components/Preloader";
import ScrollProgress from "./components/ScrollProgress";
import ParticleBackground from "./components/ParticleBackground";
import BackToTop from "./components/BackToTop";
import { ToastProvider } from "./components/Toast";

// Pages
import HomePage from "./pages/HomePage";
import PortfolioPage from "./pages/PortfolioPage";
import PortfolioSinglePage from "./pages/PortfolioSinglePage";
import ContactPage from "./pages/ContactPage";
import Preview from "./pages/Preview";
import NotFoundPage from "./pages/NotFoundPage";
import 'bootstrap-icons/font/bootstrap-icons.css';


const App = () => {
  const location = useLocation();

  useEffect(() => {
    const preloader = document.querySelector(".preloader");
    let timer;
    if (preloader) {
      timer = setTimeout(() => {
        preloader.classList.remove("visible");
        preloader.classList.add("loaded");
      }, 500);
    }

    const handleScrollTopClick = (e) => {
      if (e.target.classList.contains("scrolltotop")) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    document.addEventListener("click", handleScrollTopClick);

    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("click", handleScrollTopClick);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  return (
    <ToastProvider>
      <div className="bg-slate-950 font-inter overflow-x-hidden min-h-screen relative">
        {/* Global Effects */}
        <ParticleBackground />
        <ScrollProgress />
        <Preloader />
        <Cursor />
        <BackToTop />

        {/* Noise Texture Overlay */}
        <div
          className="fixed inset-0 pointer-events-none z-[1] opacity-[0.015]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Main Content */}
        <div className="relative z-10">
          <Header />
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage />} />
              <Route path="/home" element={<HomePage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/portfolio-single" element={<PortfolioSinglePage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path={"/preview/:category"} element={<Preview />} />
              <Route path="/preview" element={<Preview />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AnimatePresence>
          <Footer />
        </div>
      </div>
    </ToastProvider>
  );
};

export default App;
