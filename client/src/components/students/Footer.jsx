import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { assets } from "../../assets/assets";
import footerlogo from "../../assets/footerlogo.png";
import footerName from "../../assets/footerName.png";

const Footer = () => {
  const navigate = useNavigate();

  const scrollToAbout = () => {
    const aboutSection = document.getElementById("about-us");
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/?scrollTo=about");
      setTimeout(() => {
        document
          .getElementById("about-us")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  // Use onClick for Home and All Courses to ensure navigation and scroll
  const handleHomeClick = (e) => {
    e.preventDefault();
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAllCoursesClick = (e) => {
    e.preventDefault();
    navigate("/course-list");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full bg-[#111827] pt-0 pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-y-10 gap-x-16 py-12 border-b border-white/30">
          {/* 1. Logo & About Us + Social */}
          <div className="flex flex-col items-center md:items-start px-2 text-white">
            <link
              rel="stylesheet"
              href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
            />

            <div className="flex items-center gap-2 mb-4 text-4xl">
              <img src={footerlogo} alt="MindUp Logo" className="w-10 h-auto" />
              <img
                src={footerName}
                alt="MindUp Text Logo"
                className="w-24 h-auto"
              />
            </div>
            <p className="text-sm text-white/80 leading-relaxed text-center md:text-left mb-6">
              Transform your future with our online learning platform. We
              empower learners worldwide through quality education, innovative
              technology, and expert instructors.
            </p>
            <div className="flex gap-4 mt-2 text-2xl">
              <a
                href="#"
                aria-label="Facebook"
                className="hover:scale-110 transition-transform duration-200"
              >
                <i className="fab fa-facebook-f"></i>
              </a>
              <a
                href="#"
                aria-label="Twitter"
                className="hover:scale-110 transition-transform duration-200"
              >
                <i className="fab fa-twitter"></i>
              </a>
              <a
                href="#"
                aria-label="Instagram"
                className="hover:scale-110 transition-transform duration-200"
              >
                <i className="fab fa-instagram"></i>
              </a>
            </div>
          </div>

          {/* 2. Company Links */}
          <div className="flex flex-col items-center md:items-start px-2">
            <h2 className="font-semibold text-white mb-5 text-lg">Company</h2>
            <ul className="flex flex-col space-y-3 text-sm text-white/80">
              <li>
                <a
                  href="/"
                  onClick={handleHomeClick}
                  className="hover:text-green-400 transition font-medium"
                >
                  Home
                </a>
              </li>
              <li>
                <button
                  onClick={scrollToAbout}
                  className="hover:text-green-400 transition font-medium"
                >
                  About Us
                </button>
              </li>
              <li>
                <a
                  href="/course-list"
                  onClick={handleAllCoursesClick}
                  className="hover:text-green-400 transition font-medium"
                >
                  All Courses
                </a>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-green-400 transition font-medium"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  to="#"
                  className="hover:text-green-400 transition font-medium"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
          {/* 3. Contact Info */}
          <div className="flex flex-col items-center md:items-start px-2">
            <h2 className="font-semibold text-white mb-5 text-lg">
              Contact Us
            </h2>
            <div className="text-sm text-white/80 space-y-3">
              <p className="font-semibold text-white">MindUp (Pvt) Ltd</p>
              <p className="leading-relaxed">
                Colombo 03, Sri Lanka
                <br />
              </p>
              <p>
                <span className="font-semibold">Phone:</span>
                <br />
                +94 11 234 5678
              </p>
              <p>
                <span className="font-semibold">Email:</span>
                <br />
                info@mindup.lk
              </p>
            </div>
          </div>
        </div>
        <p className="py-5 text-center text-xs md:text-sm text-white/60 mb-0"></p>
      </div>
    </footer>
  );
};

export default Footer;
