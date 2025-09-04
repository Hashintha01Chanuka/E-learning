import React, { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Slidebar from './components/Slidebar'
import Footer from './components/Footer'
import Login from './components/Login'
import CourseDetails from './pages/CourseDetails'
import Pending from './pages/Pending'
import Dashboard from './pages/Dashboard'
import StudentsEnrolled from './pages/StudentsEnrolled'
import Approve from './pages/Approve'

import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import './index.css'
import PendingReviews from './pages/PendingReviews'
import ApproveReviews from './pages/ApproveReviews'

export const backendUrl = "http://localhost:5000"
export const currency = 'Rs'

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const location = useLocation()

  useEffect(() => {
    localStorage.setItem('token', token)
  }, [token])

  if (!token) {
    // If not logged in and not already on /login, redirect to /login
    return (
      <div className='bg-gray-50 min-h-screen'>
        <ToastContainer />
        {location.pathname !== '/' && <Navigate to="/" replace />}
        <Login setToken={setToken} />
      </div>
    )
  }

  return (
    <div className='bg-gray-50 min-h-screen'>
      <ToastContainer />
      <Navbar setToken={setToken} />
      <hr />
      <div className='flex w-full'>
        <Slidebar />
        <div className='w-[70%] mx-auto ml-[max(5vw,25px)] my-8 text-gray-600 text-base'>
          <Routes>
            <Route path='/educator' element={<Dashboard token={token} />} />
            <Route path='/educator/my-course' element={<Pending token={token} />} />
            <Route path='/educator/student-enrolled' element={<StudentsEnrolled />} />
            <Route path='/educator/educator-enrolled' element={<StudentsEnrolled />} />
            <Route path='/educator/courses' element={<Approve />} />
            <Route path="/course/:id" element={<CourseDetails />} />
            <Route path='/educator/reviews' element={<PendingReviews token={token} />} />
            <Route path='/educator/app-reviews' element={<ApproveReviews />} />
          </Routes>
        </div>
      </div>
      <Footer />
    </div>
  )
}

export default App
