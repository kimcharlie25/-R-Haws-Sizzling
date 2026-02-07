import React from 'react';

const Hero: React.FC = () => {
  return (
    <section className="relative bg-gradient-to-br from-brand-50 to-brand-200 py-24 px-4 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full border-8 border-brand-dark rotate-45"></div>
        <div className="absolute bottom-10 right-10 w-48 h-48 rounded-full border-4 border-brand-dark -rotate-12"></div>
      </div>
      <div className="relative max-w-4xl mx-auto text-center">
        <h1 className="text-6xl md:text-7xl font-humanist font-extrabold text-brand-dark mb-6 animate-fade-in tracking-tight">
          Sizzling Hot.<br />
          <span className="text-brand-700">R-Haws Sizzling.</span>
        </h1>
        <p className="text-xl text-brand-900/80 mb-10 max-w-2xl mx-auto animate-slide-up font-medium leading-relaxed">
          The ultimate sizzling experience in every bite.
          Fresh, hot, and made to order.
        </p>
        <div className="flex justify-center">
          <a
            href="#dim-sum"
            className="bg-brand-dark text-brand-500 px-10 py-4 rounded-xl hover:bg-brand-900 transition-all duration-300 transform hover:scale-105 font-bold text-lg shadow-xl"
          >
            ORDER NOW
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;