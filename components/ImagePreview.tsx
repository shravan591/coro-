
import React from 'react';

interface ImagePreviewProps {
  src: string;
  onRemove: () => void;
}

const XIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);

export const ImagePreview: React.FC<ImagePreviewProps> = ({ src, onRemove }) => {
  return (
    <div className="relative group aspect-square">
      <img src={src} alt="Symptom preview" className="w-full h-full object-cover rounded-lg border-2 border-slate-700" />
      <button
        onClick={onRemove}
        className="absolute top-1 right-1 bg-black/60 hover:bg-red-500/80 text-white rounded-full p-1.5 transition-all opacity-0 group-hover:opacity-100"
        aria-label="Remove image"
      >
        <XIcon />
      </button>
    </div>
  );
};
