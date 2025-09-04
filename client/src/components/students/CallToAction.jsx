import React, { useContext } from 'react'
import { assets } from '../../assets/assets'
import { AppContext } from '../../context/AppContext'

const CallToAction = () => {
  const { navigate } = useContext(AppContext);

  return (
    <div className='flex flex-col items-center gap-4 pt-10 pb-24 px-8 md:px-0'>
      <h1 className='text-xl md:text-4xl text-gray-800 font-semibold'>Learn anything, anytime, anywhere</h1>
      <p className='text-gray-500 sm:text-sm text-center max-w-2xl'>
        Unlock your potential with our diverse range of courses. From programming to data science, 
        we offer expert-led instruction to help you achieve your learning goals.
      </p>
      <div className="flex items-center font-medium gap-6 mt-4">
        <button 
          onClick={() => navigate('/course-list')} 
          className='px-10 py-3 rounded-md text-white bg-green-600 hover:bg-green-700'
        >
          Get Started
        </button>
        <button 
          onClick={() => navigate('/course-list')} 
          className='flex items-center gap-2'
        >
          Learn more <img src={assets.arrow_icon} alt="arrow" />
        </button>
      </div>
    </div>
  )
}

export default CallToAction

