import React, { useContext, useState, useEffect } from 'react';

import { assets } from '../../assets/assets';
import { Link } from 'react-router-dom';
import { useClerk, UserButton, useUser } from '@clerk/clerk-react';
import { AppContext } from '../../context/AppContext';
import newlogopic from '../../assets/newlogopic.png'
import { toast } from 'react-toastify';
import axios from 'axios'

const Navbar = () => {
  const { navigate, isEducator, backendUrl, setIsEducator, getToken } = useContext(AppContext)

  // Check if the current path includes '/course-list'
  const isCourseListPage = location.pathname.includes('/course-list');

  const { openSignIn } = useClerk()
  const { user } = useUser()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  }, [location.pathname]);

  const becomeEducator = async () => {
    try {
      if (isEducator) {
        navigate('/educator')
        return;
      }
      const token = await getToken();

      const { data } = await axios.get(backendUrl + '/api/educator/update-role', { headers: { Authorization: `Bearer ${token}` } });

      if (data.success) {
        setIsEducator(true)
        toast.success(data.message)
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      toast.error(error.message)
    }
  }

  const scrollToAbout = () => {
    const aboutSection = document.getElementById('about-us');
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#about-us');
    }
  };

  const handleHomeClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    navigate('/');
  };

  // Add dashboard menu items
  const dashboardMenuItems = [
    {
      name: 'Overview',
      path: '/my-enrollments',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      )
    },
    {
      name: 'Payments',
      path: '/payments',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      )
    }
  ];

  const educatorMenuItems = [
    {name:'Dashboard', path:'/educator', icon: assets.home_icon},
    {name:'Add Course', path:'/educator/add-course', icon: assets.add_icon},
    {name:'My Course', path:'/educator/my-course', icon: assets.my_course_icon},
    {name:'Student Enrolled', path:'/educator/student-enrolled', icon: assets.person_tick_icon},
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200 font-sans shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo Section */}
          <div className="flex items-center">
            <img 
              onClick={handleHomeClick}
              src={newlogopic} 
              alt="Logo" 
              className="h-8 sm:h-10 w-auto cursor-pointer transform hover:scale-105 active:scale-95 transition-all duration-300" 
            />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center justify-between flex-1 ml-8">
            <div className="flex items-center space-x-1">
              <button 
                onClick={handleHomeClick} 
                className="nav-link font-semibold text-gray-800 hover:text-green-600 px-4 py-2 rounded-lg transition-all duration-200 active:scale-95 tracking-wide text-[1.08rem] font-[Inter,sans-serif]"
                style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}
              >
                Home
              </button>
              <Link 
                to="/course-list" 
                className="nav-link font-semibold text-gray-800 hover:text-green-600 px-4 py-2 rounded-lg transition-all duration-200 active:scale-95 tracking-wide text-[1.08rem] font-[Inter,sans-serif]"
                style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}
              >
                All Courses
              </Link>
              <Link 
                to="/contact" 
                className="nav-link font-semibold text-gray-800 hover:text-green-600 px-4 py-2 rounded-lg transition-all duration-200 active:scale-95 tracking-wide text-[1.08rem] font-[Inter,sans-serif]"
                style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}
              >
                Contact Us
              </Link>
            </div>

            {/* User Section */}
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-4">
                  <Link 
                    to="/my-enrollments"
                    className="text-sm font-semibold text-gray-700 hover:text-cyan-700 px-3 py-2 rounded-lg transition-all duration-200 active:scale-95 flex items-center gap-2 tracking-wide"
                    style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                    My Dashboard
                  </Link>
                  <div className="h-4 w-px bg-gray-200"></div>
                  <button 
                    onClick={becomeEducator}
                    className={`text-sm font-semibold px-4 py-2 rounded-lg transition-all duration-200 active:scale-95
                      ${isEducator 
                        ? 'text-gray-700  hover:text-cyan-700' 
                        : 'text-gray-700 hover:text-green-700'
                      } tracking-wide`}
                    style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}
                  >
                    {isEducator ? 'Educator Dashboard' : 'Become Educator'}
                  </button>
                  <UserButton 
                    appearance={{
                      elements: {
                        avatarBox: "w-9 h-9 ring-2 ring-cyan-200 hover:ring-green-500 transition-all duration-200"
                      }
                    }}
                  />
                </div>
              ) : (
                <button
                  onClick={() => openSignIn()}
                  className="inline-flex items-center px-4 py-2 text-sm font-semibold text-white 
                           bg-gradient-to-r from-green-600 to-cyan-600 border border-transparent rounded-lg 
                           hover:bg-gradient-to-l hover:from-cyan-600 hover:to-green-600
                           focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 
                           transition-all duration-200 shadow-sm active:scale-95 tracking-wide"
                  style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}
                >
                  Sign In
                </button>
              )}
            </div>
          </div>

          {/* Mobile Navigation Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="relative inline-flex items-center justify-center p-2 rounded-lg text-gray-700 
                       hover:bg-green-50 focus:outline-none transition-all duration-200 active:scale-95"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              <div className="flex flex-col gap-1.5">
                <span 
                  className={`block h-0.5 w-5 bg-gray-600 transform transition-all duration-300 
                    ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`}>
                </span>
                <span 
                  className={`block h-0.5 w-5 bg-gray-600 transition-opacity duration-300 
                    ${mobileMenuOpen ? 'opacity-0' : ''}`}>
                </span>
                <span 
                  className={`block h-0.5 w-5 bg-gray-600 transform transition-all duration-300 
                    ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}>
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div 
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm md:hidden transition-opacity duration-300
          ${mobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setMobileMenuOpen(false)}
      ></div>

      {/* Mobile Menu Panel - Updated */}
      <div className={`md:hidden fixed right-0 top-[64px] sm:top-[80px] w-[280px] h-[calc(100vh-64px)] 
        bg-white shadow-xl transform transition-transform duration-300 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="h-full overflow-y-auto pb-safe font-sans">
          {/* Sign In Section for Non-authenticated Users */}
          {!user && (
            <div className="p-4 border-b border-gray-100">
              <button
                onClick={() => { openSignIn(); setMobileMenuOpen(false); }}
                className="w-full bg-gradient-to-r from-green-600 to-cyan-600 text-white rounded-lg py-2.5 font-semibold 
                         hover:bg-gradient-to-l hover:from-cyan-600 hover:to-green-600 transition-colors active:scale-95"
                style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}
              >
                Sign In
              </button>
            </div>
          )}

          {/* Navigation Links */}
          <div className="py-2">
            {/* Basic Links */}
            <Link to="/" className="mobile-nav-link font-semibold text-gray-800 hover:text-green-600 px-4 py-3 rounded-lg transition-all duration-200 active:scale-95 block tracking-wide"
              style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}>
              <span>Home</span>
            </Link>
            <Link to="/course-list" className="mobile-nav-link font-semibold text-gray-800 hover:text-green-600 px-4 py-3 rounded-lg transition-all duration-200 active:scale-95 block tracking-wide"
              style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}>
              <span>All Courses</span>
            </Link>

            {user && (
              <>
                {/* Dashboard Items */}
                <div className="pt-2 pb-1">
                  <div className="px-4 text-xs font-semibold text-cyan-600 uppercase tracking-wider"
                    style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}>
                    Dashboard
                  </div>
                </div>
                {dashboardMenuItems.map((item) => (
                  <Link 
                    key={item.name}
                    to={item.path}
                    className="flex items-center px-4 py-3 text-gray-700 hover:bg-cyan-50 rounded-lg transition-all duration-200 active:scale-95 font-medium tracking-wide"
                    style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.icon}
                    <span className="ml-3">{item.name}</span>
                  </Link>
                ))}

                {/* Features */}
                <div className="pt-2 pb-1">
                  <div className="px-4 text-xs font-semibold text-green-600 uppercase tracking-wider"
                    style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}>
                    Features
                  </div>
                </div>
                <Link to="/study-groups" className="mobile-nav-link font-semibold text-gray-800 hover:text-green-600 px-4 py-3 rounded-lg transition-all duration-200 active:scale-95 block tracking-wide"
                  style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}>
                  <span>Study Groups</span>
                </Link>
                <Link to="/stress-predictor" className="mobile-nav-link font-semibold text-gray-800 hover:text-green-600 px-4 py-3 rounded-lg transition-all duration-200 active:scale-95 block tracking-wide"
                  style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}>
                  <span>Stress Predictor</span>
                </Link>

                {/* Educator Menu Items */}
                {isEducator && (
                  <>
                    <div className="pt-2 pb-1">
                      <div className="px-4 text-xs font-semibold text-cyan-600 uppercase tracking-wider"
                        style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}>
                        Educator
                      </div>
                    </div>
                    {educatorMenuItems.map((item) => (
                      <Link 
                        key={item.name}
                        to={item.path}
                        className="flex items-center px-4 py-3 text-gray-700 hover:bg-cyan-50 rounded-lg transition-all duration-200 active:scale-95 font-medium tracking-wide"
                        style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <img src={item.icon} alt="" className="w-5 h-5" />
                        <span className="ml-3">{item.name}</span>
                      </Link>
                    ))}
                  </>
                )}
              </>
            )}
          </div>

          {/* User Profile Section */}
          {user && (
            <div className="absolute bottom-0 left-0 right-0 border-t border-gray-100 bg-white p-4">
              <div className="flex items-center gap-3">
                <UserButton afterSignOutUrl="/" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate" style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}>
                    {user.fullName}
                  </p>
                  <p className="text-xs text-gray-500 truncate" style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}>
                    {user.primaryEmailAddress?.emailAddress}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
