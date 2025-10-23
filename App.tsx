import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { analyzeSymptoms } from './services/geminiService';
import { Header } from './components/Header';
import { Disclaimer } from './components/Disclaimer';
import { ImagePreview } from './components/ImagePreview';
import { Loader } from './components/Loader';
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


type ChatRole = 'user' | 'assistant';

interface ChatMessage {
  role: ChatRole;
  text: string;
  images?: ImageFile[];
}

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      role: 'assistant',
      text: '**Disclaimer:** I am an AI assistant and not a medical professional. This chat is for educational purposes only. Please consult a qualified healthcare provider for medical advice.\n\nDescribe your symptoms. You may also attach photos via camera or upload, or use the mic to speak.',
    },
  ]);

  const [inputText, setInputText] = useState<string>('');
  const [pendingImages, setPendingImages] = useState<ImageFile[]>([]);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  const canSend = useMemo(() => inputText.trim().length > 0 || pendingImages.length > 0, [inputText, pendingImages]);

  useEffect(() => {
    if (!chatContainerRef.current) return;
    chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
  }, [messages, isSending]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;
    const filesArray = Array.from(event.target.files);
    const imageFiles: ImageFile[] = filesArray.map((file: File) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setPendingImages(prev => [...prev, ...imageFiles]);
  };

  const removePendingImage = (index: number) => {
    setPendingImages(prevImages => prevImages.filter((_, i) => i !== index));
  };

  const handleCapture = (file: File) => {
    const imageFile: ImageFile = { file, preview: URL.createObjectURL(file) };
    setPendingImages(prev => [...prev, imageFile]);
    setIsCameraOpen(false);
  };

  const handleVoiceInput = (transcript: string) => {
    setInputText(prev => (prev ? `${prev} ${transcript}` : transcript).trim());
  };

  const handleSend = useCallback(async () => {
    if (!canSend || isSending) return;

    setIsSending(true);
    setError(null);

    const userMessage: ChatMessage = {
      role: 'user',
      text: inputText.trim(),
      images: pendingImages,
    };

    // Optimistically append user message
    setMessages(prev => [...prev, userMessage]);

    try {
      const aiText = await analyzeSymptoms(userMessage.text, (userMessage.images ?? []).map(img => img.file));
      const assistantMessage: ChatMessage = { role: 'assistant', text: aiText };
      setMessages(prev => [...prev, assistantMessage]);
      setInputText('');
      setPendingImages([]);
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSending(false);
    }
  }, [canSend, inputText, pendingImages, isSending]);

  return (
    <div className="min-h-screen bg-slate-900 text-gray-200 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      {isCameraOpen && (
        <CameraCapture onCapture={handleCapture} onClose={() => setIsCameraOpen(false)} />
      )}

      <div className="w-full max-w-4xl mx-auto">
        <Header />
        <main className="mt-8">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-700 flex flex-col h-[70vh]">
            {/* Messages List */}
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`${msg.role === 'user' ? 'bg-cyan-600 text-white' : 'bg-slate-900 text-gray-200'} max-w-[85%] rounded-2xl px-4 py-3 border ${msg.role === 'user' ? 'border-cyan-500' : 'border-slate-700'}`}>
                    {/* Text */}
                    <div className="whitespace-pre-wrap break-words">
                      {msg.text}
                    </div>
                    {/* Images */}
                    {msg.images && msg.images.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                        {msg.images.map((image, imageIdx) => (
                          <img key={imageIdx} src={image.preview} alt="Attached" className="w-full h-24 object-cover rounded-lg border border-slate-700" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isSending && (
                <div className="flex justify-start">
                  <div className="bg-slate-900 text-gray-200 max-w-[85%] rounded-2xl px-4 py-3 border border-slate-700">
                    <span className="opacity-70">Analyzing...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Composer */}
            <div className="border-t border-slate-700 p-3">
              <div className="relative">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Describe your symptoms… or use the mic."
                  rows={3}
                  className="w-full p-4 pr-14 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors placeholder-gray-500 resize-none"
                />
                <SpeechRecognitionButton onTranscript={handleVoiceInput} />
              </div>

              {/* Attachment controls */}
              <div className="mt-3 grid sm:grid-cols-2 gap-3">
                <FileUploader onFileChange={handleImageChange} />
                <button
                  onClick={() => setIsCameraOpen(true)}
                  className="w-full flex items-center justify-center px-4 py-3 bg-slate-800 text-gray-300 rounded-lg border-2 border-dashed border-slate-600 hover:bg-slate-700 hover:border-cyan-500 transition-colors"
                >
                  <CameraIcon />
                  <span>Use Camera</span>
                </button>
              </div>

              {pendingImages.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-gray-500 mb-2">Attachments</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {pendingImages.map((image, index) => (
                      <ImagePreview key={index} src={image.preview} onRemove={() => removePendingImage(index)} />
                    ))}
                  </div>
                </div>
              )}

              {error && <p className="text-red-400 mt-3 text-sm">{error}</p>}

              <div className="mt-3 flex justify-end">
                <button
                  onClick={handleSend}
                  disabled={!canSend || isSending}
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-lg transition-all"
                >
                  {isSending ? 'Sending…' : 'Send'}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <Disclaimer />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;