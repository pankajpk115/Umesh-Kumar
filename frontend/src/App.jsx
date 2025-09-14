import React, { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Cursor from "./components/Cursor";
import Preloader from "./components/Preloader";

// Pages
import HomePage from "./pages/HomePage";
import PortfolioPage from "./pages/PortfolioPage";
import PortfolioSinglePage from "./pages/PortfolioSinglePage";
import ContactPage from "./pages/ContactPage";
import Preview from "./pages/Preview";
import 'bootstrap-icons/font/bootstrap-icons.css';


const App = () => {
  useEffect(() => {
    // Preloader
    const preloader = document.querySelector(".preloader");
    if (preloader) {
      const timer = setTimeout(() => {
        preloader.classList.remove("visible");
        preloader.classList.add("loaded");
      }, 500);
      return () => clearTimeout(timer);
    }

    // Scroll to top handler
    const handleScrollTopClick = (e) => {
      if (e.target.classList.contains("scrolltotop")) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    document.addEventListener("click", handleScrollTopClick);

    // Cleanup
    return () => {
      document.removeEventListener("click", handleScrollTopClick);
    };
  }, []);

  return (
    <div className="bg-white font-opensans overflow-x-hidden">
      <Preloader />
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/portfolio-single" element={<PortfolioSinglePage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path={"/preview/:category"}  element={<Preview />} />
        <Route path="/preview" element={<Preview />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      <Footer />
      <Cursor />
    </div>
  );
};

export default App;
