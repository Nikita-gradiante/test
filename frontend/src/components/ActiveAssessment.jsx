import React, { useState, useEffect, useRef } from 'react';
import { Play, Mic, Camera, Wifi, HelpCircle, Pause, AlertCircle } from 'lucide-react';

const ActiveAssessment = () => {
  const [isRecording, setIsRecording] = useState(true);
  const [timer, setTimer] = useState(0);
  const userVideoRef = useRef(null);

  // Mock Question Data
  const question = "Can you describe a time when you had to advocate for a user need that directly conflicted with a high-priority business stakeholder's request? How did you manage that negotiation?";

  // 1. Activate User's Webcam (Top Right Box)
  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (userVideoRef.current) {
          userVideoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera Error:", err);
      }
    };
    startCamera();
  }, []);

  // 2. Timer Logic for "REC 2:41"
  useEffect(() => {
    let interval;
    if (isRecording) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Format seconds into MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] font-sans text-gray-900 flex flex-col">
      
      {/* --- Header --- */}
      <header className="px-8 py-4 flex items-center justify-between bg-white border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#1a73e8] rounded-lg"></div>
          <span className="font-bold text-lg">MySkillProfile</span>
        </div>
        <div className="flex gap-2">
           {/* Placeholder for header icons */}
           <div className="w-8 h-8 bg-gray-200 rounded-md"></div>
           <div className="w-8 h-8 bg-gray-200 rounded-md"></div>
        </div>
      </header>

      {/* --- Main Content --- */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-8 flex flex-col">
        
        {/* Phase Title & Progress */}
        <div className="mb-6">
           <h2 className="font-bold text-lg mb-2">Phase 1 of 3: Technical & Behavioral Interview</h2>
           <div className="w-full max-w-md bg-gray-200 rounded-full h-2">
              <div className="bg-[#1a73e8] h-2 rounded-full w-1/3"></div>
           </div>
        </div>

        {/* Two Column Layout */}
        <div className="flex gap-6 h-[500px]">
           
           {/* LEFT: AI Interviewer & Question */}
           <div className="flex-1 flex flex-col gap-4">
              
              {/* AI Video Area (Large) */}
              <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 relative flex items-center justify-center">
                 {/* Placeholder for AI Video */}
                 <div className="w-20 h-20 border-4 border-gray-300 rounded-full flex items-center justify-center pl-2">
                    <Play size={32} className="text-gray-300 fill-current" />
                 </div>
                 
                 {/* Badge */}
                 <div className="absolute bottom-4 left-4 bg-gray-200/80 text-gray-600 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div> AI INTERVIEWER ACTIVE
                 </div>
              </div>

              {/* Question Card */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                 <h3 className="text-[#1a73e8] text-xs font-bold uppercase tracking-wider mb-2">Current Question</h3>
                 <p className="text-lg font-bold text-gray-900 leading-snug">
                    "{question}"
                 </p>
              </div>
           </div>

           {/* RIGHT: User Camera & Controls */}
           <div className="w-[380px] flex flex-col gap-4">
              
              {/* User Webcam (Small) */}
              <div className="h-56 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden relative">
                 <video 
                    ref={userVideoRef}
                    autoPlay 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover transform scale-x-[-1]"
                 />
                 <div className="absolute top-3 right-3 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-md">
                    REC {formatTime(timer)}
                 </div>
              </div>

              {/* Control Actions */}
              <div className="space-y-3">
                 <button 
                    onClick={() => setIsRecording(false)}
                    className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3.5 rounded-lg shadow-sm transition-colors text-sm"
                 >
                    Stop & Submit Answer
                 </button>

                 <div className="flex gap-3">
                    <button 
                        onClick={() => setIsRecording(!isRecording)}
                        className="flex-1 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold py-3 rounded-lg text-sm flex items-center justify-center gap-2"
                    >
                       <Pause size={16} /> Pause
                    </button>
                    <button className="flex-1 bg-[#1a73e8] hover:bg-blue-700 text-white font-bold py-3 rounded-lg text-sm">
                       Next
                    </button>
                 </div>
              </div>

              {/* Pro Tip Box */}
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mt-auto">
                 <div className="flex gap-2 items-start">
                    <div className="mt-0.5"><AlertCircle size={14} className="text-[#1a73e8]" /></div>
                    <div>
                        <h4 className="font-bold text-gray-900 text-xs mb-1">Pro Tip</h4>
                        <p className="text-[10px] text-gray-500 leading-relaxed">
                            Ensure you are in a quiet place, well-lit environment. 
                            Speak clearly towards the microphone.
                        </p>
                    </div>
                 </div>
              </div>

           </div>
        </div>

      </main>

      {/* --- Footer Status Bar --- */}
      <footer className="bg-white border-t border-gray-200 py-3 px-8 flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
         <div className="flex-1"></div> {/* Spacer */}
         
         <div className="flex gap-8">
            <span className="flex items-center gap-1.5 text-green-600">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Mic Active
            </span>
            <span className="flex items-center gap-1.5 text-green-600">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Camera Active
            </span>
            <span className="flex items-center gap-1.5 text-green-600">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Secure Connection
            </span>
         </div>

         <div className="flex-1 flex justify-end">
            <button className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
                <HelpCircle size={14} className="text-gray-500"/>
            </button>
         </div>
      </footer>

    </div>
  );
};

export default ActiveAssessment;