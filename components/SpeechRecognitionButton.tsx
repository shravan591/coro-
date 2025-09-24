import React, { useState, useEffect, useRef } from 'react';

// A simple Microphone icon component
const MicIcon: React.FC<{ isListening: boolean }> = ({ isListening }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={`h-6 w-6 ${isListening ? 'text-cyan-400' : 'text-gray-400'}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
    <line x1="12" y1="19" x2="12" y2="23"></line>
    <line x1="8" y1="23" x2="16" y2="23"></line>
  </svg>
);

interface SpeechRecognitionButtonProps {
  onTranscript: (transcript: string) => void;
}

// Check for SpeechRecognition API
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const isSpeechRecognitionSupported = !!SpeechRecognition;

export const SpeechRecognitionButton: React.FC<SpeechRecognitionButtonProps> = ({ onTranscript }) => {
  const [isListening, setIsListening] = useState(false);
  // FIX: 'SpeechRecognition' refers to a value, but is being used as a type here. Changed to `any` to resolve the error.
  const recognitionRef = useRef<any | null>(null);

  useEffect(() => {
    if (!isSpeechRecognitionSupported) {
      console.warn("Speech recognition not supported by this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false; // Stop after a pause
    recognition.interimResults = false; // We only want the final result
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript.trim();
      onTranscript(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };
    
    recognition.onend = () => {
        setIsListening(false);
    };

    recognitionRef.current = recognition;

    // Cleanup function
    return () => {
        if(recognitionRef.current) {
            recognitionRef.current.stop();
        }
    }
  }, [onTranscript]);

  const handleToggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  if (!isSpeechRecognitionSupported) {
    return null; // Don't render the button if the API is not supported
  }

  return (
    <button
      type="button"
      onClick={handleToggleListening}
      className={`absolute bottom-3 right-3 p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 ${isListening ? 'bg-cyan-900/50' : 'hover:bg-slate-700'}`}
      aria-label={isListening ? 'Stop listening' : 'Start listening'}
    >
      <MicIcon isListening={isListening} />
      {isListening && <span className="absolute inset-0 rounded-full bg-cyan-400 opacity-50 animate-ping"></span>}
    </button>
  );
};
