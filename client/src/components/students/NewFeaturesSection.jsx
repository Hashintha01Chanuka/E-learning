import React from 'react';

const NewFeaturesSection = () => {
  const features = [
    {
      icon: (
        <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="3" y="7" width="18" height="10" rx="2" className="fill-green-50" />
          <path d="M8 12h8M12 8v8" strokeLinecap="round" />
        </svg>
      ),
      title: "Stress Predictor",
      description: "Assess your well-being with our AI-powered stress predictor and get personalized recommendations."
    },
    {
      icon: (
        <svg className="w-10 h-10 text-cyan-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="4" y="4" width="16" height="16" rx="2" className="fill-cyan-50" />
          <path d="M8 8h8M8 12h8M8 16h4" strokeLinecap="round" />
        </svg>
      ),
      title: "Smart Notes",
      description: "Take, organize, and access your study notes anywhere, anytime—never lose track of your learning."
    },
    {
      icon: (
        <svg className="w-10 h-10 text-yellow-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="2" y="7" width="20" height="14" rx="2" className="fill-yellow-50" />
          <path d="M4 7V5a2 2 0 012-2h12a2 2 0 012 2v2" />
          <path d="M8 17h8" strokeLinecap="round" />
        </svg>
      ),
      title: "Learning Heatmap",
      description: "Visualize your study habits and progress with our interactive heatmap—stay motivated every day."
    },
    {
      icon: (
        <svg className="w-10 h-10 text-purple-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" className="fill-purple-50" />
          <path d="M8 15v-2a4 4 0 018 0v2" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      ),
      title: "Study Chat Groups",
      description: "Collaborate and connect with peers in real-time chat groups—learn together, grow together."
    }
  ];

  return (
    <section className="py-16 bg-gradient-to-b from-green-50 to-white">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-800 mb-4">
          Discover Our Latest Features
        </h2>
        <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
          We’re constantly innovating to make your learning journey smarter, easier, and more engaging.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 p-8 flex flex-col items-center text-center border border-green-100"
            >
              <div className="mb-5 flex items-center justify-center w-16 h-16 rounded-full bg-green-50 shadow">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default NewFeaturesSection;
