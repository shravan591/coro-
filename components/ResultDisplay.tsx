
import React from 'react';

interface ResultDisplayProps {
  result: string;
  onReset: () => void;
}

const parseMarkdown = (text: string) => {
    // Basic markdown to HTML conversion
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong class="text-cyan-400">$1</strong>') // Bold
        .replace(/### (.*?)\n/g, '<h3 class="text-xl font-bold text-cyan-400 mt-6 mb-2">$1</h3>') // H3
        .replace(/## (.*?)\n/g, '<h2 class="text-2xl font-bold text-cyan-300 mt-8 mb-4">$1</h2>') // H2
        .replace(/\* (.*?)\n/g, '<li class="ml-5 list-disc">$1</li>') // List items
        .replace(/(\n){2,}/g, '<br/><br/>'); // Paragraphs
};

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, onReset }) => {
  const formattedResult = parseMarkdown(result);

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-2xl border border-slate-700 animate-fade-in">
        <h2 className="text-3xl font-bold text-cyan-400 mb-6">AI Analysis Result</h2>
        <div 
            className="prose prose-invert prose-p:text-gray-300 prose-li:text-gray-300 space-y-4"
            dangerouslySetInnerHTML={{ __html: formattedResult }}
        />
        <button
            onClick={onReset}
            className="w-full mt-10 py-3 px-6 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg shadow-lg transition-all transform hover:scale-105"
        >
            Start New Analysis
        </button>
    </div>
  );
};
