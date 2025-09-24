import React, { useRef, useEffect, useState, useCallback } from 'react';

const CameraIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

const XIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);


interface CameraCaptureProps {
  onCapture: (file: File) => void;
  onClose: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isStreamReady, setIsStreamReady] = useState(false);

  useEffect(() => {
    let mediaStream: MediaStream | null = null;
    const enableCamera = async () => {
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.onloadedmetadata = () => {
            setIsStreamReady(true);
          };
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError("Could not access camera. Please ensure you have granted permission and are using a secure (HTTPS) connection.");
      }
    };

    enableCamera();

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        canvas.toBlob(blob => {
          if (blob) {
            const fileName = `capture-${Date.now()}.png`;
            const file = new File([blob], fileName, { type: 'image/png' });
            onCapture(file);
          }
        }, 'image/png');
      }
    }
  }, [onCapture]);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 animate-fade-in">
      <div className="relative bg-slate-900 p-4 rounded-lg shadow-2xl border border-slate-700 w-full max-w-2xl">
        <button onClick={onClose} className="absolute top-2 right-2 text-white bg-black/50 rounded-full p-2 hover:bg-red-500/80 transition-colors z-10" aria-label="Close camera">
            <XIcon />
        </button>
        
        {error ? (
          <div className="text-red-400 p-8 text-center">{error}</div>
        ) : (
          <div className="flex flex-col items-center">
            <video ref={videoRef} autoPlay playsInline className="w-full h-auto rounded-md" />
            <canvas ref={canvasRef} className="hidden" />
            <button
              onClick={handleCapture}
              disabled={!isStreamReady}
              className="mt-4 p-4 bg-cyan-600 rounded-full text-white hover:bg-cyan-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-500 transition-transform transform hover:scale-110 disabled:bg-slate-700 disabled:cursor-not-allowed disabled:scale-100"
              aria-label="Capture photo"
            >
              <CameraIcon className="w-8 h-8" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
