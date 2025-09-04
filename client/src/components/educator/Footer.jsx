import React from 'react'
import { assets } from '../../assets/assets'

const Footer = () => {
  return (
    <footer className="w-full bg-white border-t border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto">
        <div className="flex md:flex-row flex-col-reverse items-center justify-between px-6 py-4">
          <div className='flex items-center gap-4'>
            <img className='hidden md:block h-8' src={assets.newlogopic} alt="logo" />
            <div className='hidden md:block h-6 w-px bg-gray-200'></div>
            <p className='text-sm text-gray-600'>
              Copyright © {new Date().getFullYear()} MindUp. All rights reserved.
            </p>
          </div>
          <div className='flex items-center gap-3'>
            <a href="#">
              <img src={assets.facebook_icon} alt="facebook_icon" />
            </a>
            <a href="#">
              <img src={assets.twitter_icon} alt="twitter_icon" />
            </a>
            <a href="#">
              <img src={assets.instagram_icon} alt="instagram_icon" />
            </a>

          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
