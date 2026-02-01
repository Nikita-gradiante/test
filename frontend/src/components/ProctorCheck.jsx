import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Circle, Camera, Mic, Wifi, ArrowLeft, LogOut } from 'lucide-react';

const ProctorCheck = () => {
    const navigate = useNavigate();
    const videoRef = useRef(null);
    const streamRef = useRef(null);

    // Check states
    const [cameraActive, setCameraActive] = useState(false);
    const [microphoneActive, setMicrophoneActive] = useState(false);
    const [internetStable, setInternetStable] = useState(false);

    // Loading states
    const [cameraLoading, setCameraLoading] = useState(false);
    const [micLoading, setMicLoading] = useState(false);
    const [internetLoading, setInternetLoading] = useState(false);

    // Error states
    const [cameraError, setCameraError] = useState('');
    const [micError, setMicError] = useState('');

    // Get logged in user name
    const userName = localStorage.getItem('userName') || 'Praneth Ram';

    // Calculate progress
    const completedSteps = [cameraActive, microphoneActive, internetStable].filter(Boolean).length;
    const progressPercentage = Math.round((completedSteps / 3) * 100);
    const allChecksPassed = cameraActive && microphoneActive && internetStable;

    // Cleanup stream on unmount
    useEffect(() => {
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    // Check camera access
    const checkCamera = async () => {
        setCameraLoading(true);
        setCameraError('');

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            streamRef.current = stream;

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }

            setCameraActive(true);
        } catch (err) {
            console.error('Camera error:', err);
            setCameraError('Camera access denied. Please allow camera access.');
            setCameraActive(false);
        } finally {
            setCameraLoading(false);
        }
    };

    // Check microphone access
    const checkMicrophone = async () => {
        setMicLoading(true);
        setMicError('');

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            if (streamRef.current) {
                stream.getAudioTracks().forEach(track => {
                    streamRef.current.addTrack(track);
                });
            } else {
                streamRef.current = stream;
            }

            setMicrophoneActive(true);
        } catch (err) {
            console.error('Microphone error:', err);
            setMicError('Microphone access denied. Please allow microphone access.');
            setMicrophoneActive(false);
        } finally {
            setMicLoading(false);
        }
    };

    // Check internet connection
    const checkInternet = async () => {
        setInternetLoading(true);

        try {
            if (!navigator.onLine) {
                setInternetStable(false);
                return;
            }

            const startTime = Date.now();
            const response = await fetch('https://www.google.com/favicon.ico', {
                mode: 'no-cors',
                cache: 'no-store'
            });
            const latency = Date.now() - startTime;

            setInternetStable(latency < 2000);
        } catch (err) {
            console.error('Internet check error:', err);
            setInternetStable(navigator.onLine);
        } finally {
            setInternetLoading(false);
        }
    };

    // Auto-start checks on component mount
    useEffect(() => {
        const runChecks = async () => {
            await checkCamera();
            await checkMicrophone();
            await checkInternet();
        };
        runChecks();
    }, []);

    // Handle begin session
    const handleBeginSession = () => {
        if (allChecksPassed) {
            navigate('/assessment/active');
        }
    };

    // Handle back navigation
    const handleBack = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
        navigate('/employee/dashboard');
    };

    const handleLogout = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    return (
        <div
            className="min-h-screen flex flex-col"
            style={{
                fontFamily: 'Lato, Arial, sans-serif',
                fontWeight: 400,
                lineHeight: 1.2,
                background: 'linear-gradient(135deg, #F8F9FB 0%, #EEF2FF 50%, #F8F9FB 100%)',
            }}
        >
            {/* Header */}
            <header
                className="px-8 py-4 flex justify-between items-center"
                style={{
                    background: 'linear-gradient(135deg, #1a1a4e 0%, #2d2d8a 50%, #4a4aff 100%)',
                }}
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-sm">M</span>
                    </div>
                    <h1 className="text-lg text-white" style={{ fontWeight: 700 }}>MySkillProfile</h1>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div
                            className="w-8 h-8 rounded-full flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #4a4aff 0%, #7c3aed 100%)' }}
                        >
                            <span className="text-sm font-medium text-white">
                                {userName.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <span className="text-sm font-medium text-white">{userName}</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-sm transition-all shadow-md hover:shadow-lg"
                        style={{
                            backgroundColor: '#e74c3c',
                            fontFamily: 'Lato, Arial, sans-serif',
                            fontWeight: 600,
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#c0392b'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#e74c3c'}
                    >
                        <LogOut size={16} />
                        Logout
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-3xl w-full mx-auto px-8 py-8">

                {/* Back Button */}
                <button
                    onClick={handleBack}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
                >
                    <ArrowLeft size={16} />
                    Back to Dashboard
                </button>

                {/* Title */}
                <div className="text-center mb-8">
                    <h2
                        className="text-2xl text-gray-900 mb-2"
                        style={{ fontWeight: 700 }}
                    >
                        System & Proctoring Check
                    </h2>
                    <p className="text-gray-500 text-sm">Ensure you are clearly visible inside the frame</p>
                </div>

                {/* Main Card */}
                <div
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8"
                    style={{ boxShadow: '0 4px 20px rgba(26, 26, 78, 0.08)' }}
                >

                    {/* Camera Preview */}
                    <div
                        className="relative w-full aspect-video bg-gray-100 rounded-xl overflow-hidden mb-6 flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)' }}
                    >
                        {cameraActive ? (
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="flex flex-col items-center gap-3 text-gray-400">
                                <div
                                    className="w-20 h-20 rounded-full flex items-center justify-center"
                                    style={{ background: 'linear-gradient(135deg, #1a1a4e 0%, #4a4aff 100%)' }}
                                >
                                    <Camera size={32} className="text-white" />
                                </div>
                                <span
                                    className="text-xs font-medium px-3 py-1 rounded-full text-white"
                                    style={{ background: 'linear-gradient(135deg, #1a1a4e 0%, #4a4aff 100%)' }}
                                >
                                    {cameraLoading ? 'Requesting Access...' : 'Ready for Proctoring'}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Checklist */}
                    <div className="space-y-4 mb-6">

                        {/* Camera Check */}
                        <div
                            onClick={!cameraActive ? checkCamera : undefined}
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${!cameraActive ? 'cursor-pointer hover:bg-gray-50' : ''}`}
                        >
                            {cameraActive ? (
                                <CheckCircle className="text-green-500" size={24} />
                            ) : (
                                <Circle className={`text-gray-300 ${cameraLoading ? 'animate-pulse' : ''}`} size={24} />
                            )}
                            <span className={`${cameraActive ? 'text-gray-900' : 'text-gray-500'}`} style={{ fontWeight: 600 }}>
                                Camera Active
                            </span>
                            {cameraLoading && <span className="text-xs text-blue-500 ml-auto">Checking...</span>}
                            {cameraError && <span className="text-xs text-red-500 ml-auto">{cameraError}</span>}
                        </div>

                        {/* Microphone Check */}
                        <div
                            onClick={!microphoneActive ? checkMicrophone : undefined}
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${!microphoneActive ? 'cursor-pointer hover:bg-gray-50' : ''}`}
                        >
                            {microphoneActive ? (
                                <CheckCircle className="text-green-500" size={24} />
                            ) : (
                                <Circle className={`text-gray-300 ${micLoading ? 'animate-pulse' : ''}`} size={24} />
                            )}
                            <span className={`${microphoneActive ? 'text-gray-900' : 'text-gray-500'}`} style={{ fontWeight: 600 }}>
                                Microphone Ready
                            </span>
                            {micLoading && <span className="text-xs text-blue-500 ml-auto">Checking...</span>}
                            {micError && <span className="text-xs text-red-500 ml-auto">{micError}</span>}
                        </div>

                        {/* Internet Check */}
                        <div
                            onClick={!internetStable ? checkInternet : undefined}
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${!internetStable ? 'cursor-pointer hover:bg-gray-50' : ''}`}
                        >
                            {internetStable ? (
                                <CheckCircle className="text-green-500" size={24} />
                            ) : (
                                <Circle className={`text-gray-300 ${internetLoading ? 'animate-pulse' : ''}`} size={24} />
                            )}
                            <span className={`${internetStable ? 'text-gray-900' : 'text-gray-500'}`} style={{ fontWeight: 600 }}>
                                Stable Connection
                            </span>
                            {internetLoading && <span className="text-xs text-blue-500 ml-auto">Checking...</span>}
                        </div>

                    </div>

                    {/* Progress Bar */}
                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-xs text-gray-500">Proctoring Check Progress</span>
                            <span
                                className="text-xs"
                                style={{ color: '#4a4aff', fontWeight: 700 }}
                            >
                                {progressPercentage}% Complete
                            </span>
                        </div>
                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                                className="h-full rounded-full transition-all duration-500 ease-out"
                                style={{
                                    width: `${progressPercentage}%`,
                                    background: 'linear-gradient(135deg, #1a1a4e 0%, #4a4aff 100%)'
                                }}
                            />
                        </div>
                    </div>

                    {/* Info Text */}
                    <p className="text-xs text-gray-400 text-center mb-6">
                        Demanding system camera for TechCorp environment.
                    </p>

                    {/* Buttons */}
                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={handleBeginSession}
                            disabled={!allChecksPassed}
                            className={`px-8 py-3 rounded-lg text-sm transition-all ${allChecksPassed
                                ? 'text-white shadow-sm'
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                }`}
                            style={{
                                background: allChecksPassed
                                    ? 'linear-gradient(135deg, #1a1a4e 0%, #2d2d8a 50%, #4a4aff 100%)'
                                    : undefined,
                                fontWeight: 700,
                            }}
                        >
                            Begin Session
                        </button>
                        <button
                            onClick={handleBack}
                            className="px-6 py-3 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                            style={{ fontWeight: 500 }}
                        >
                            Need more help?
                        </button>
                    </div>

                    {/* Footer Status Indicators */}
                    <div className="flex justify-center gap-6 mt-8 pt-6 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${microphoneActive ? 'bg-green-500' : 'bg-gray-300'}`} />
                            <span className="text-xs text-gray-500">Mic Active</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${cameraActive ? 'bg-green-500' : 'bg-gray-300'}`} />
                            <span className="text-xs text-gray-500">Camera Active</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${internetStable ? 'bg-green-500' : 'bg-gray-300'}`} />
                            <span className="text-xs text-gray-500">Secure Connection</span>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
};

export default ProctorCheck;
