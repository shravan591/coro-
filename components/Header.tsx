
import React from 'react';

const SyringeIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m18 2 4 4" />
    <path d="m17 7 3-3" />
    <path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-2.6-2.6c-1-1-1-2.5 0-3.4L15 1" />
    <path d="m9 15-5 5" />
    <path d="m14.5 9.5 5 5" />
  </svg>
);


export const Header: React.FC = () => {
  return (
    <header className="text-center flex flex-col items-center">
      <div className="p-3 bg-slate-800 rounded-full mb-4 border-2 border-slate-700">
        <SyringeIcon />
      </div>
      <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
        Symptom AI Analyzer
      </h1>
      <p className="mt-3 text-lg text-gray-400 max-w-2xl">
        Get AI-powered insights into your health symptoms.
      </p>
    </header>
  );
};
