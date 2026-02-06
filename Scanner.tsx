import React, { useRef, useState, useEffect } from 'react';
import { Camera, StopCircle, RefreshCw, X, Loader2, User, Settings, LogOut, Edit2 } from 'lucide-react';
import { MealType } from '../types';

interface ScannerProps {
  onScan: (videoBlob: Blob, mealType: MealType) => void;
  onCancel: () => void;
  onEditProfile: () => void;
  onSwitchUser: () => void;
}

export const Scanner: React.FC<ScannerProps> = ({ onScan, onCancel, onEditProfile, onSwitchUser }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [mealType, setMealType] = useState<MealType>(MealType.Lunch);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [mimeType, setMimeType] = useState<string>('video/webm');
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    // Determine supported mime type
    const types = [
      'video/webm;codecs=vp9',
      'video/webm',
      'video/mp4',
      'video/mp4;codecs=h264'
    ];
    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        setMimeType(type);
        break;
      }
    }

    startCamera();
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let interval: number;
    if (isRecording) {
      interval = window.setInterval(() => {
        setRecordingTime((prev) => {
            if (prev >= 10) { // Auto stop after 10s
                stopRecording();
                return 10;
            }
            return prev + 0.1;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      alert("Unable to access camera. Please allow permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const startRecording = () => {
    if (!stream) return;
    setShowMenu(false);
    
    // 3s Countdown
    setCountdown(3);
    const countInterval = setInterval(() => {
        setCountdown(prev => {
            if (prev === 1) {
                clearInterval(countInterval);
                setCountdown(null);
                
                // Actual start
                chunksRef.current = [];
                const recorder = new MediaRecorder(stream, { mimeType });
                mediaRecorderRef.current = recorder;

                recorder.ondataavailable = (e) => {
                    if (e.data.size > 0) chunksRef.current.push(e.data);
                };

                recorder.onstop = () => {
                    const blob = new Blob(chunksRef.current, { type: mimeType });
                    onScan(blob, mealType);
                };

                recorder.start();
                setIsRecording(true);
                setRecordingTime(0);

                return null;
            }
            return (prev || 1) - 1;
        });
    }, 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {/* Header */}
      <div className="absolute top-0 w-full p-4 flex justify-between items-center z-20 bg-gradient-to-b from-black/80 to-transparent">
        <button onClick={onCancel} className="p-2 rounded-full bg-white/10 text-white backdrop-blur-md opacity-0 pointer-events-none">
          {/* Placeholder to balance layout if needed, currently hidden */}
          <X size={24} />
        </button>
        <div className="bg-black/50 backdrop-blur-md rounded-full px-4 py-1 border border-white/10">
          <span className="text-neon-blue font-mono text-xs uppercase tracking-widest animate-pulse">
            AI Vision Active
          </span>
        </div>
        
        {/* Profile Menu */}
        <div className="relative">
            <button 
                onClick={() => setShowMenu(!showMenu)} 
                className={`p-2 rounded-full transition-all ${showMenu ? 'bg-neon-blue text-black' : 'bg-white/10 text-white backdrop-blur-md'}`}
            >
                <User size={24} />
            </button>
            
            {showMenu && (
                <div className="absolute top-12 right-0 w-48 bg-dark-card border border-gray-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                    <button 
                        onClick={onEditProfile}
                        className="w-full text-left px-4 py-3 text-sm text-white hover:bg-white/5 flex items-center gap-2"
                    >
                        <Edit2 size={16} className="text-neon-blue" /> Edit Profile
                    </button>
                    <div className="h-px bg-gray-800" />
                    <button 
                        onClick={onSwitchUser}
                        className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2"
                    >
                        <LogOut size={16} /> Switch User
                    </button>
                </div>
            )}
        </div>
      </div>

      {/* Main Viewfinder */}
      <div className="relative flex-1 bg-gray-900 overflow-hidden" onClick={() => setShowMenu(false)}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        
        {/* Scanning Overlay */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Corner Brackets */}
          <div className="absolute top-8 left-8 w-16 h-16 border-t-4 border-l-4 border-neon-blue/80 rounded-tl-3xl"></div>
          <div className="absolute top-8 right-8 w-16 h-16 border-t-4 border-r-4 border-neon-blue/80 rounded-tr-3xl"></div>
          <div className="absolute bottom-32 left-8 w-16 h-16 border-b-4 border-l-4 border-neon-blue/80 rounded-bl-3xl"></div>
          <div className="absolute bottom-32 right-8 w-16 h-16 border-b-4 border-r-4 border-neon-blue/80 rounded-br-3xl"></div>
          
          {/* Central Reticle */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-neon-blue/30 rounded-full flex items-center justify-center">
             <div className="w-60 h-60 border border-white/20 rounded-full animate-pulse-slow"></div>
             {isRecording && (
                 <div className="absolute inset-0 bg-neon-red/10 animate-pulse rounded-full"></div>
             )}
          </div>

          {/* Scan Line */}
          {!isRecording && !countdown && (
            <div className="absolute top-0 left-0 w-full h-1 bg-neon-blue/50 shadow-[0_0_20px_#00f3ff] animate-scan-line"></div>
          )}

          {/* Countdown Overlay */}
          {countdown && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                <span className="text-9xl font-bold text-white animate-bounce">{countdown}</span>
            </div>
          )}
        </div>

        {/* Meal Selector - Floating above controls */}
        <div className="absolute bottom-32 w-full flex justify-center z-20">
             <div className="flex bg-black/60 backdrop-blur-lg rounded-full p-1 border border-white/10 pointer-events-auto">
                 {[MealType.Breakfast, MealType.Lunch, MealType.Dinner, MealType.Snack].map(type => (
                     <button
                        key={type}
                        onClick={(e) => { e.stopPropagation(); setMealType(type); }}
                        className={`px-4 py-2 rounded-full text-xs font-bold uppercase transition-all ${mealType === type ? 'bg-neon-blue text-black shadow-[0_0_15px_rgba(0,243,255,0.4)]' : 'text-gray-400 hover:text-white'}`}
                     >
                         {type}
                     </button>
                 ))}
             </div>
        </div>
      </div>

      {/* Controls */}
      <div className="h-32 bg-black flex items-center justify-center relative z-20">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gray-800 to-transparent"></div>
        
        {isRecording ? (
            <div className="flex flex-col items-center gap-2">
                <button
                    onClick={stopRecording}
                    className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center relative group"
                >
                    <div className="w-16 h-16 bg-neon-red rounded-lg transition-all group-hover:scale-90"></div>
                    {/* Progress Ring roughly represented */}
                    <svg className="absolute top-0 left-0 w-full h-full -rotate-90 pointer-events-none">
                        <circle cx="50%" cy="50%" r="36" fill="none" stroke="#333" strokeWidth="4" />
                        <circle 
                            cx="50%" cy="50%" r="36" fill="none" stroke="#ff0055" strokeWidth="4" 
                            strokeDasharray="226"
                            strokeDashoffset={226 - (226 * (recordingTime / 10))}
                            className="transition-all duration-100 ease-linear"
                        />
                    </svg>
                </button>
                <span className="text-neon-red font-mono font-bold animate-pulse">RECORDING {Math.floor(recordingTime)}s</span>
            </div>
        ) : (
            <div className="flex flex-col items-center gap-2">
                <button
                    onClick={startRecording}
                    className="w-20 h-20 rounded-full border-4 border-white/50 flex items-center justify-center group overflow-hidden"
                >
                    <div className="w-16 h-16 bg-white rounded-full transition-all group-hover:scale-90 group-active:scale-75"></div>
                </button>
                <span className="text-gray-400 text-xs uppercase tracking-widest">Hold to Scan 360°</span>
            </div>
        )}
      </div>
    </div>
  );
};