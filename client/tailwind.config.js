/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{html,js,jsx,ts,tsx}"], // Include .jsx, .ts, .tsx
  theme: {
    extend: {
      fontSize : {
        'course-deatails-heading-small' : ['26px','36px'],
        'course-deatails-heading-large' : ['36px','44px'],
        'home-heading-small' : ['28px','34px'],
        'home-heading-large' : ['45px','54px'],
        'default': ['15px','21px']
      },
      gridTemplateColumns:{
        'auto' : 'repeat(auto-fit, minmax(200px, 1fr))'
      },
      spacing:{
        'section-height' : '500px',
        'mobile-nav': '60px',
        'desktop-nav': '80px',
      },
      maxWidth: {
        'course-card' : '424px'
      
      },
      boxShadow: {
        'custom-card': '0px 4px 15px 2px rgba(0, 0, 0, 0.1)',
      },
      screens: {
        'xs': '360px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      },
      minHeight: {
        'main-content': 'calc(100vh - var(--nav-height))'
      },
      keyframes: {
        slideDown: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(0)' }
        }
      },
      animation: {
        slideDown: 'slideDown 0.2s ease-out'
      }
    },
  },
  plugins: [],
}
