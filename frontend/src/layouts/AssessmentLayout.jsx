import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

const AssessmentLayout = () => {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let localStream = null;

    const enableStream = async () => {
      try {
        // Request Camera & Mic
        localStream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: true 
        });
        setStream(localStream);
        setError(false);
      } catch (err) {
        console.error("Camera access denied:", err);
        setError(true);
      }
    };

    enableStream();

    // CLEANUP: This runs ONLY when the user leaves the entire Assessment Section
    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop()); // Turns off light
      }
      setStream(null);
    };
  }, []);

  // Pass the stream down to children (SystemCheck & ActiveAssessment)
  return (
    <div className="w-full h-screen">
      <Outlet context={{ stream, error }} />
    </div>
  );
};

export default AssessmentLayout;