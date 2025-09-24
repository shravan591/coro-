import React from 'react';

const loadingMessages = [
  "Analyzing symptoms with AI...",
  "Cross-referencing medical databases...",
  "Consulting digital medical journals...",
  "Evaluating provided images...",
  "Compiling potential insights...",
  "Almost there, finalizing analysis..."
];

export const Loader: React.FC = () => {
  const [message, setMessage] = React.useState(loadingMessages[0]);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setMessage(prevMessage => {
        const currentIndex = loadingMessages.indexOf(prevMessage);
        const nextIndex = (currentIndex + 1) % loadingMessages.length;
        return loadingMessages[nextIndex];
      });
    }, 2500);

    return () => clearInterval(interval);
  }, []);


  return (
    <div className="flex flex-col items-center justify-center p-8 bg-slate-800/50 rounded-2xl shadow-2xl border border-slate-700 animate-fade-in">
      <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-6 text-lg text-gray-300 transition-opacity duration-500">{message}</p>
    </div>
  );
};