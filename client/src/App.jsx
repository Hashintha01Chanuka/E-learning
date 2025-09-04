import React from 'react';
import { Route, Routes, useMatch, Navigate } from 'react-router-dom';
import Home from './pages/student/Home';
import CourseList from './pages/student/CourseList'; // Assuming CourseList exists
import Navbar from './components/students/Navbar';
import CourseDetails from './pages/student/CourseDetails';
import MyEnrollments from './pages/student/MyEnrollment';
import Player from './pages/student/Player';
import Loading from './components/students/Loading';
import Educator from './pages/educator/Educator';
import Dashboard from './pages/educator/Dashboard';
import AddCourse from './pages/educator/AddCourse';
import MyCourse from './pages/educator/MyCourse';
import StudentsEnrolled from './pages/educator/StudentsEnrolled';
import "quill/dist/quill.snow.css";
import { ToastContainer } from 'react-toastify'
import AddFeedback from './pages/student/AddFeedback';
import { FeedbackProvider } from './context/FeedbackContext';
import ContactUs from './pages/student/ContactUs';
import { useAuth } from "@clerk/clerk-react";
import StudentAnalytics from './pages/student/StudentAnalytics'; // Add this import
import StudyGroups from './pages/student/StudyGroups';
import Payments from './pages/student/Payments';
import PaymentHistory from './components/students/PaymentHistory';
import VerifyPayment from './pages/student/VerifyPayment'; // Add VerifyPayment import
import StressPredictor from './pages/student/StressPredictor';
import StressPredictorPro from './pages/student/StressPredictorPro';
import StressSubscription from "./pages/student/StressSubscription";
import VerifyStressSubscription from "./pages/student/VerifyStressSubscription";
import RequireSubscription from './components/students/RequireSubscription';
import Mylearning from './pages/student/Mylearning';
import BecomeEducatorInfo from './pages/student/BecomeEducatorInfo';
import EducatorProfile from './pages/educator/EducatorProfile';
import ManageStudyGroups from './pages/educator/ManageStudyGroups';

// Add this security middleware component
const SecureRoute = ({ children }) => {
  const { isSignedIn, isLoaded } = useAuth();

  React.useEffect(() => {
    // Add security headers
    const meta = document.createElement('meta');
    meta.httpEquiv = 'Cache-Control';
    meta.content = 'no-cache, no-store, must-revalidate';
    document.head.appendChild(meta);
    
    return () => document.head.removeChild(meta);
  }, []);

  if (!isLoaded) {
    return <Loading />;
  }
  
  return isSignedIn ? children : <Navigate to="/" replace />;
};

const App = () => {
  const isEducatorRoute = useMatch('/educator/*');

  return (
    <FeedbackProvider>
      <div className="min-h-screen flex flex-col bg-white">
        <ToastContainer
          position="top-center"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          className="mt-16 sm:mt-20" // Adjust for navbar height
        />
        
        {!isEducatorRoute && <Navbar />}
        
        <main className="flex-1 w-full">
          <div className="content-spacing">
            <Routes>
              <Route path='/' element={<Home />} />
              <Route path='/course-list' element={<CourseList />} />
              <Route path='/course-list/:input' element={<CourseList />} />
              <Route path='/course/:id' element={<CourseDetails />} />
              <Route path="/course/:courseId/analytics" element={
                <SecureRoute>
                  <StudentAnalytics />
                </SecureRoute>
              } />
              
              {/* Protect sensitive routes */}
              <Route path='/my-enrollments' element={
                <SecureRoute>
                  <MyEnrollments />
                </SecureRoute>
              } />
              <Route path='/my-learning' element={
                <SecureRoute>
                  <Mylearning />
                </SecureRoute>
              } />
              <Route path='/payments' element={
                <SecureRoute>
                  <PaymentHistory />
                </SecureRoute>
              } />
              <Route path='/player/:courseId' element={
                <SecureRoute>
                  <Player />
                </SecureRoute>
              } />
              
              {/* Protect educator routes */}
              <Route path='/educator' element={
                <SecureRoute>
                  <Educator />
                </SecureRoute>
              }>
                <Route path='/educator' element={<Dashboard />} />
                <Route path='add-course' element={<AddCourse />} />
                <Route path='my-course' element={<MyCourse />} />
                <Route path='student-enrolled' element={<StudentsEnrolled />} />
                <Route path='email-configure' element={<EducatorProfile />} />
                <Route path='manage-study-groups' element={<ManageStudyGroups />} />
              </Route>

              <Route path='/loading/:path' element={<Loading />} />
              <Route path='/add-feedback' element={<AddFeedback />} />
              <Route path='/contact' element={<ContactUs />} />
              <Route path='/study-groups' element={
                <SecureRoute>
                  <StudyGroups />
                </SecureRoute>
              } />
              <Route 
                path="/verify-payment" 
                element={
                  <SecureRoute>
                    <VerifyPayment />
                  </SecureRoute>
                } 
              />
              <Route 
                path="/stress-predictor" 
                element={
                  <SecureRoute>
                    <StressPredictor />
                  </SecureRoute>
                } 
              />
              <Route 
                path="/stress-predictor-pro" 
                element={
                  <SecureRoute>
                    <RequireSubscription>
                      <StressPredictorPro />
                    </RequireSubscription>
                  </SecureRoute>
                } 
              />
              <Route 
                path="/stress-subscription" 
                element={
                  <SecureRoute>
                    <StressSubscription />
                  </SecureRoute>
                } 
              />
              <Route 
                path="/verify-stress-subscription" 
                element={
                  <SecureRoute>
                    <VerifyStressSubscription />
                  </SecureRoute>
                } 
              />
              <Route path="/become-educator-info" element={<BecomeEducatorInfo />} />
            </Routes>
          </div>
        </main>
      </div>
    </FeedbackProvider>
  );
};

export default App;
