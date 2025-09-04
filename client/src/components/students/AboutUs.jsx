import React from 'react';
import { assets } from '../../assets/assets';
import WhyChooseUs from './WhyChooseUs';

function AboutUs() {
  return (
    <div id="about-us" className="container mx-auto px-4 py-16 max-w-7xl">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">About Us</h1>
        <p className="text-lg text-gray-600">
          Learn more about our mission and vision to empower learners worldwide.
        </p>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-8 md:gap-12 px-4 md:px-6 py-10">
        {/* Left Section with Images */}
        <div className="w-full md:w-1/3 flex items-center justify-center">
          <div className="relative w-full max-w-sm h-[28rem] flex items-center justify-center">
            {/* Decorative background gradient blob */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-60 h-60 bg-green-100 rounded-full blur-3xl opacity-70 z-0"></div>
            {/* Main image, larger and centered */}
            <img
              src={assets.about2}
              alt="Learning"
              className="absolute left-4 top-10 w-56 h-72 object-cover rounded-2xl shadow-2xl border-4 border-white z-10 transform -rotate-3 hover:scale-105 transition duration-300"
            />
            {/* Overlapping image, larger and offset */}
            <img
              src={assets.about3}
              alt="Education"
              className="absolute right-4 bottom-10 w-56 h-72 object-cover rounded-2xl shadow-2xl border-4 border-white z-20 transform rotate-3 hover:scale-105 transition duration-300"
            />
            {/* Spacer for layout */}
            <div className="w-full h-full invisible"></div>
          </div>
        </div>

        {/* Middle Section (About Us) */}
        <div className="w-full md:w-1/3 bg-slate-700 text-white rounded-xl shadow-lg p-6 md:p-8">
          <h2 className="text-2xl font-semibold mb-4">About Us</h2>
          <p className="text-sm md:text-base leading-relaxed">
            At MINDUP, we make learning easy, flexible, and accessible for everyone. 
            Our online courses are designed to help you gain new skills and achieve 
            your goals at your own pace.
            <br /><br />
            With experienced instructors and engaging materials, we provide a flexible 
            learning experience that fits seamlessly into your daily life—whether for 
            career growth or personal enrichment.
          </p>
        </div>

        {/* Right Section (Our Story) */}
        <div className="w-full md:w-1/3 bg-white p-8 rounded-lg shadow-lg">
          <h2 className="text-3xl font-semibold mb-6">Our Story</h2>
          <p className="text-gray-600 mb-6 leading-relaxed">
            Founded in early 2025, MindUp emerged from a simple yet powerful vision: to revolutionize 
            online education in Sri Lanka. As a startup founded by passionate educators and tech 
            enthusiasts, we identified the growing need for accessible, quality education in the 
            digital age.
          </p>
         
          
          <div className="mt-8 grid grid-cols-2 gap-6">
            <div className="text-center">
              <h3 className="text-3xl font-bold text-green-600">1K+</h3>
              <p className="text-gray-600">Growing Students</p>
            </div>
            <div className="text-center">
              <h3 className="text-3xl font-bold text-green-600">50+</h3>
              <p className="text-gray-600">Expert Mentors</p>
            </div>
          </div>
        </div>
      </div>
      
      <WhyChooseUs features={[
        {
          icon: "🚀",
          title: "Launch Special Pricing",
          description: "Get access to premium courses at special introductory rates"
        },
        {
          icon: "🎯",
          title: "Industry-Focused",
          description: "Courses designed to meet current market demands"
        },
        {
          icon: "🌟",
          title: "Personal Attention",
          description: "Small batch sizes ensuring individual attention"
        },
        {
          icon: "🔄",
          title: "Regular Updates",
          description: "Course content updated monthly to stay current"
        }
      ]} />
    </div>
  );
}

export default AboutUs;
