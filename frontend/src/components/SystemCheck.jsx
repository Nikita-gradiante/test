import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Circle, Wifi, Camera, Mic, Loader2, AlertCircle } from 'lucide-react';

const SystemCheck = () => {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  
  // State for checks
  const [checks, setChecks] = useState({
    camera: 'pending', // pending, success, error
    mic: 'pending',
    connection: 'pending'
  });
  
  const [stream, setStream] = useState(null);
  const [loading, setLoading] = useState(true);
  const [permissionError, setPermissionError] = useState(false);

  // 1. Run Checks on Mount
  useEffect(() => {
    const runSystemChecks = async () => {
      try {
        // A. Request Camera & Mic Permissions
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setStream(mediaStream);
        
        // Attach stream to video element
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }

        // Update States to Success
        setChecks(prev => ({ ...prev, camera: 'success', mic: 'success' }));

      } catch (err) {
        console.error("Media Error:", err);
        setChecks(prev => ({ ...prev, camera: 'error', mic: 'error' }));
        setPermissionError(true);
      }

      // B. Check Connection (Simple online check)
      if (navigator.onLine) {
         // Simulate a quick ping delay
         setTimeout(() => {
            setChecks(prev => ({ ...prev, connection: 'success' }));
            setLoading(false);
         }, 1500); 
      } else {
        setChecks(prev => ({ ...prev, connection: 'error' }));
        setLoading(false);
      }
    };

    runSystemChecks();

    // Cleanup: Stop camera when leaving page
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleBeginSession = () => {
    // Navigate to the actual Assessment questions page (We will build this next)
    navigate('/assessment/active'); 
  };

  const allPassed = checks.camera === 'success' && checks.mic === 'success' && checks.connection === 'success';

  return (
    <div className="min-h-screen bg-[#F8F9FB] font-sans text-gray-900 flex flex-col items-center justify-center p-4">
      
      {/* Header Info */}
      <div className="absolute top-6 left-8 flex items-center gap-2">
         <div className="w-8 h-8 bg-[#1a73e8] rounded-lg"></div>
         <span className="font-bold text-lg">MySkillProfile</span>
      </div>
      <div className="absolute top-6 right-8 flex items-center gap-2">
         <div className="w-8 h-8 rounded-full bg-blue-100"></div>
         <span className="font-medium text-sm">Praneeth Ram</span>
      </div>

      {/* Main Card */}
      <div className="max-w-xl w-full text-center">
        
        <h1 className="text-3xl font-bold mb-2">System & Proctoring Check</h1>
        <p className="text-gray-500 mb-8">Ensure you are clearly visible inside the frame</p>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            
            {/* Video Preview Area */}
            <div className="bg-gray-100 rounded-xl h-64 w-full mb-8 relative overflow-hidden flex items-center justify-center">
                {permissionError ? (
                   <div className="text-red-500 flex flex-col items-center">
                      <AlertCircle size={32} className="mb-2"/>
                      <p className="text-sm font-semibold">Camera Access Denied</p>
                      <p className="text-xs">Please enable permissions in your browser settings.</p>
                   </div>
                ) : (
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    muted 
                    playsInline 
                    className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
                  />
                )}
                
                {/* Overlay Badge */}
                {!permissionError && (
                  <div className="absolute bottom-4 bg-blue-600 text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-md">
                     Ready for Generation
                  </div>
                )}
            </div>

            {/* Checklist */}
            <div className="space-y-6 max-w-xs mx-auto mb-10 text-left">
                
                {/* Check 1: Camera */}
                <div className="flex items-center gap-4">
                    {checks.camera === 'success' ? <CheckCircle className="text-green-500" size={24} /> : <Circle className="text-gray-300" size={24} />}
                    <div>
                        <p className="font-bold text-sm text-gray-900">Camera Active</p>
                        <p className="text-xs text-gray-400">Visual verification enabled</p>
                    </div>
                </div>

                {/* Check 2: Mic */}
                <div className="flex items-center gap-4">
                    {checks.mic === 'success' ? <CheckCircle className="text-green-500" size={24} /> : <Circle className="text-gray-300" size={24} />}
                     <div>
                        <p className="font-bold text-sm text-gray-900">Microphone Ready</p>
                        <p className="text-xs text-gray-400">Audio capture enabled</p>
                    </div>
                </div>

                {/* Check 3: Connection */}
                <div className="flex items-center gap-4">
                     {checks.connection === 'success' ? <CheckCircle className="text-green-500" size={24} /> : <Loader2 className="animate-spin text-blue-500" size={24} />}
                     <div>
                        <p className="font-bold text-sm text-gray-900">Stable Connection</p>
                        <p className="text-xs text-gray-400">Network latency check</p>
                    </div>
                </div>
            </div>

            {/* Bottom Action Area */}
            <div className="border-t border-gray-100 pt-6">
                 {loading ? (
                    <div className="w-full bg-gray-100 rounded-full h-1.5 mb-4 overflow-hidden">
                        <div className="bg-blue-600 h-1.5 rounded-full w-2/3 animate-pulse"></div>
                    </div>
                 ) : null }
                 
                 <p className="text-xs text-gray-400 mb-4">Generating custom datasets for TechCorp environment.</p>
                 
                 <div className="flex items-center justify-center gap-4">
                    <button 
                        onClick={handleBeginSession}
                        disabled={!allPassed}
                        className={`px-8 py-3 rounded-lg font-bold text-sm transition-all ${
                            allPassed 
                            ? 'bg-[#1a73e8] hover:bg-blue-700 text-white shadow-md' 
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                    >
                        Begin Session
                    </button>
                    <a href="#" className="text-xs text-gray-400 hover:text-gray-600 underline">Need more help?</a>
                 </div>

                 <div className="flex justify-center gap-6 mt-6 text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                     <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>Mic Active</span>
                     <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>Camera Active</span>
                     <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>Secure Connection</span>
                 </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default SystemCheck;