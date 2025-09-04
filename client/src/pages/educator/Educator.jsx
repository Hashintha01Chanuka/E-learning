import React from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../../components/students/Navbar'
import Slidebar from '../../components/educator/Slidebar'


const Educator = () => {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="pt-[64px] sm:pt-[0px] min-h-screen">
        <Slidebar />
        <div className="md:ml-72 ml-16">
          <div className="p-6">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Educator
