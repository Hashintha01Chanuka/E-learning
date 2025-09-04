import React, { useContext } from 'react'
import { assets } from '../../assets/assets'
import { AppContext } from '../../context/AppContext';
import { NavLink } from 'react-router-dom';

const Slidebar = () => {

  const { isEducator } = useContext(AppContext)

  const menuItems = [
    {name:'Dashboard', path:'/educator',icon: assets.home_icon},
    {name:'Add Course', path:'/educator/add-course',icon: assets.add_icon},
    {name:'My Course', path:'/educator/my-course',icon: assets.my_course_icon},
    {name:'Configure Email', path:'/educator/email-configure',icon: assets.person_tick_icon},
    {name:'Student Enrolled', path:'/educator/student-enrolled',icon: assets.person_tick_icon},
    {name:'Manage Study Groups', path:'/educator/manage-study-groups',icon: assets.group_icon || assets.person_tick_icon},
  ];


  return isEducator && (
    <div className="hidden md:block fixed top-[64px] sm:top-[80px] left-0 bottom-0 w-72 border-r border-gray-200 bg-white shadow-sm overflow-y-auto">
      <div className="pt-6 px-4">
        <div className="mb-4 pl-2">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider md:block hidden">
            Main Menu
          </h2>
        </div>
        {menuItems.map((item) => (
          <NavLink
            to={item.path}
            key={item.name}
            end={item.path === '/educator'}
            className={({isActive}) => `
              flex items-center md:flex-row flex-col md:justify-start
              justify-center py-3 px-4 mb-1 rounded-lg transition-all duration-200
              ${isActive 
                ? 'bg-green-50 text-green-600 font-medium shadow-sm border border-green-100' 
                : 'hover:bg-gray-50 text-gray-600 hover:text-gray-900'
              }
            `}
          >
            <img src={item.icon} alt="" className="w-5 h-5" />
            <span className="md:block hidden ml-3 text-sm font-medium">{item.name}</span>
          </NavLink>
        ))}
      </div>
    </div>
  )
}

export default Slidebar
