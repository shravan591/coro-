import React, { useState, useCallback } from 'react';
import { analyzeSymptoms } from './services/geminiService';
import { Header } from './components/Header';
import { Disclaimer } from './components/Disclaimer';
import { ImagePreview } from './components/ImagePreview';
import { Loader } from './components/Loader';
import { ResultDisplay } from './components/ResultDisplay';
import { FileUploader } from './components/FileUploader';
import { CameraCapture } from './components/CameraCapture';
import { SpeechRecognitionButton } from './components/SpeechRecognitionButton';
import type { ImageFile } from './types';

const CameraIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);


const App: React.FC = () => {
  const [symptoms, setSymptoms] = useState<string>('');
  const [images, setImages] = useState<ImageFile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const filesArray = Array.from(event.target.files);
      // FIX: Explicitly type `file` as `File` to resolve type inference issues.
      const imageFiles: ImageFile[] = filesArray.map((file: File) => ({
        file: file,
        preview: URL.createObjectURL(file),
      }));
      setImages(prevImages => [...prevImages, ...imageFiles]);
    }
  };

  const removeImage = (index: number) => {
    // FIX: Use functional update for `setImages` to prevent issues with stale state.
    setImages(prevImages => prevImages.filter((_, i) => i !== index));
  };

  const handleCapture = (file: File) => {
    const imageFile: ImageFile = {
      file: file,
      preview: URL.createObjectURL(file),
    };
    setImages(prevImages => [...prevImages, imageFile]);
    setIsCameraOpen(false);
  };

  const handleVoiceInput = (transcript: string) => {
    setSymptoms(prevSymptoms => (prevSymptoms ? `${prevSymptoms} ${transcript}` : transcript).trim());
  };


  const handleSubmit = useCallback(async () => {
    if (!symptoms.trim()) {
      setError('Please describe your symptoms.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult('');

    try {
      const response = await analyzeSymptoms(symptoms, images.map(img => img.file));
      setResult(response);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [symptoms, images]);

  return (
    <div className="min-h-screen bg-slate-900 text-gray-200 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      {isCameraOpen && (
        <CameraCapture 
          onCapture={handleCapture} 
          onClose={() => setIsCameraOpen(false)} 
        />
      )}
      <div className="w-full max-w-4xl mx-auto">
        <Header />
        <main className="mt-8">
          {!result && !isLoading && (
            <div className="bg-slate-800/50 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-2xl border border-slate-700">
              <h2 className="text-2xl font-bold text-cyan-400 mb-4">Symptom Checker</h2>
              <p className="text-gray-400 mb-6">
                Describe your symptoms in detail and upload or capture any relevant photos. Our AI will provide an analysis.
              </p>

              <div className="space-y-6">
                <div className="relative w-full">
                  <textarea
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder="For example: I have a sore throat, a persistent cough, and a skin rash on my arm... or click the mic to speak."
                    className="w-full h-40 p-4 pr-14 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors placeholder-gray-500 resize-none"
                  />
                  <SpeechRecognitionButton onTranscript={handleVoiceInput} />
                </div>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  <FileUploader onFileChange={handleImageChange} />
                  <button 
                    onClick={() => setIsCameraOpen(true)}
                    className="w-full flex items-center justify-center px-4 py-4 bg-slate-800 text-gray-300 rounded-lg border-2 border-dashed border-slate-600 cursor-pointer hover:bg-slate-700 hover:border-cyan-500 transition-colors"
                  >
                    <CameraIcon />
                    <span>Use Camera</span>
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2 text-center">You can upload or take multiple photos.</p>

                {images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {images.map((image, index) => (
                      <ImagePreview key={index} src={image.preview} onRemove={() => removeImage(index)} />
                    ))}
                  </div>
                )}
              </div>
              
              {error && <p className="text-red-400 mt-4 text-center">{error}</p>}

              <button
                onClick={handleSubmit}
                disabled={isLoading || !symptoms.trim()}
                className="w-full mt-8 py-3 px-6 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-lg transition-all transform hover:scale-105 disabled:scale-100"
              >
                {isLoading ? 'Analyzing...' : 'Analyze Symptoms'}
              </button>
            </div>
          )}

          {isLoading && <Loader />}
          
          {result && !isLoading && (
            <ResultDisplay result={result} onReset={() => {
              setResult('');
              setSymptoms('');
              setImages([]);
              setError(null);
            }} />
          )}

          <Disclaimer />
        </main>
      </div>
    </div>
  );
};

export default App;