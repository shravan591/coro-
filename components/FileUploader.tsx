import React from 'react';

interface FileUploaderProps {
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const UploadIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileChange }) => {
  return (
    <div>
      <label 
        htmlFor="file-upload" 
        className="w-full h-full flex items-center justify-center px-4 py-4 bg-slate-800 text-gray-300 rounded-lg border-2 border-dashed border-slate-600 cursor-pointer hover:bg-slate-700 hover:border-cyan-500 transition-colors"
      >
        <UploadIcon />
        <span>Upload Photos</span>
      </label>
      <input
        id="file-upload"
        type="file"
        multiple
        accept="image/*"
        onChange={onFileChange}
        className="hidden"
      />
    </div>
  );
};
