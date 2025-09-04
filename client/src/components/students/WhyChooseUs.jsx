import React from 'react';

const WhyChooseUs = () => {
  const features = [
    {
      icon: (
        // Changed icon: wallet with checkmark for "Affordable & Accessible"
        <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="3" y="7" width="18" height="10" rx="2" className="fill-green-50" />
          <path d="M3 9V7a2 2 0 012-2h14a2 2 0 012 2v2" />
          <circle cx="17" cy="12" r="1.5" />
          <path d="M7 15l2 2 4-4" stroke="currentColor" strokeWidth="2" fill="none" />
        </svg>
      ),
      title: "Affordable & Accessible",
      description: "Quality learning made easy with budget-friendly options for all."
    },
    {
      icon: (
        <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" className="fill-green-50" />
          <path d="M12 6v6l4 2" strokeLinecap="round" />
        </svg>
      ),
      title: "24/7 Support",
      description: "Help is always available, day or night."
    },
    {
      icon: (
        <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path className="fill-green-50" d="M12 3l3.09 6.26L22 10.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 15.14l-5-4.87 6.91-1.01z"/>
          <path d="M12 3l3.09 6.26L22 10.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 15.14l-5-4.87 6.91-1.01z"/>
        </svg>
      ),
      title: "Industry Certified",
      description: "Courses meet top professional standards."
    },
    {
      icon: (
        <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="2" y="7" width="20" height="14" rx="2" className="fill-green-50" />
          <path d="M8 21v-2a4 4 0 018 0v2" strokeLinecap="round" />
        </svg>
      ),
      title: "Flexible Learning",
      description: "Learn at your own pace, anywhere, anytime."
    }
  ];

  return (
    <div className="bg-gray-50 py-16 mt-12">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
          Why Choose Us?
        </h2>
        <div className="flex flex-col lg:flex-row gap-8 justify-center items-stretch">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white p-8 rounded-2xl shadow-md shadow-green-100 hover:-translate-y-2 hover:shadow-lg hover:shadow-green-200 transition-all duration-300 flex flex-col items-center w-full lg:w-1/4 mb-8 lg:mb-0"
            >
              <div className="mb-5 flex items-center justify-center w-16 h-16 rounded-full bg-green-50 shadow">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800 text-center">{feature.title}</h3>
              <p className="text-gray-600 text-center">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WhyChooseUs;
