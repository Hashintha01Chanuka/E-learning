import React from 'react'
import { assets, dummyEducatorData } from '../../assets/assets'
import { UserButton, useUser } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'

const Navbar = () => {
  const { user } = useUser()
  const navigate = useNavigate()

  const handleLogoClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    navigate('/');
  };

  return (
    <nav className="fixed top-0 inset-x-0 bg-white border-b border-gray-200 z-50">
      <div className="container-fluid">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <img 
            src={assets.newlogopic} 
            alt="Logo" 
            onClick={handleLogoClick}
            className="h-8 sm:h-10 w-auto cursor-pointer hover:opacity-80 transition-opacity" 
          />
          <div className="flex items-center gap-3 sm:gap-4">
            <p className="text-sm sm:text-base text-gray-700">
              Hi! {user ? user.fullName : 'Developer'}
            </p>
            {user ? <UserButton /> : <img className="w-8 sm:w-10 h-8 sm:h-10 rounded-full" src={assets.profile_img} />}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
