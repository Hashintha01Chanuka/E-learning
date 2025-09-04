import React from 'react'
import Hero from '../../components/students/Hero'
import Companies from '../../components/students/Companies'
import CourseSection from '../../components/students/CourseSection'
import Feedback from '../../components/students/Feedback'
import CallToAction from '../../components/students/CallToAction'
import Footer from '../../components/students/Footer'
import AboutUs from '../../components/students/AboutUs'
import PopularCoursesSection from '../../components/students/PopularCoursesSection'
import BestInstructorsSection from '../../components/students/BestInstructorsSection'
import FeaturedCourseMarketing from '../../components/students/FeaturedCourseMarketing'
import NewFeaturesSection from '../../components/students/NewFeaturesSection'

const Home = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <Hero />  
        <CourseSection />
        <NewFeaturesSection />
        <PopularCoursesSection />
        <AboutUs />
        <FeaturedCourseMarketing />
        <Feedback />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
