import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Camera, Shield, Send, LogOut, ArrowLeft } from 'lucide-react';

const Roleplay = () => {
    const navigate = useNavigate();
    const chatContainerRef = useRef(null);
    const inputRef = useRef(null);

    // Timer state
    const [timeRemaining, setTimeRemaining] = useState(845); // 14:05 in seconds
    const [isTimerRunning, setIsTimerRunning] = useState(true);

    // Chat state
    const [messages, setMessages] = useState([
        {
            id: 1,
            sender: 'persona',
            text: "I've reviewed your roadmap for Project Velocity. While the feature set looks great for the customers, my team is already committed to the legacy infrastructure migration. If we pivot to these new integrations now, we risk a total system freeze by Q4. How do you propose we balance this?"
        }
    ]);
    const [inputText, setInputText] = useState('');
    const [questionNumber, setQuestionNumber] = useState(1);
    const totalQuestions = 5;

    // Persona info
    const persona = {
        name: 'Alex Rivera',
        role: 'Senior Product Manager',
        avatar: null
    };

    // Status indicators
    const [micActive, setMicActive] = useState(true);
    const [cameraActive, setCameraActive] = useState(true);

    // Timer effect
    useEffect(() => {
        if (!isTimerRunning || timeRemaining <= 0) return;

        const timer = setInterval(() => {
            setTimeRemaining(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [isTimerRunning, timeRemaining]);

    // Format time
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Auto scroll to bottom
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSendMessage = () => {
        if (!inputText.trim()) return;

        // Add user message
        const userMessage = {
            id: messages.length + 1,
            sender: 'user',
            text: inputText.trim()
        };
        setMessages(prev => [...prev, userMessage]);
        setInputText('');

        // Simulate persona response after delay
        setTimeout(() => {
            const responses = [
                "That's an interesting perspective. How would you prioritize between customer satisfaction and technical debt?",
                "I appreciate your approach. What metrics would you use to measure the success of this phased rollout?",
                "Good point. How would you communicate this change to the stakeholders?",
                "Let's consider the risks. What's your contingency plan if the Salesforce integration faces delays?",
                "Thank you for the discussion. You've shown good strategic thinking. Let's wrap up the roleplay."
            ];

            if (questionNumber < totalQuestions) {
                const personaResponse = {
                    id: messages.length + 2,
                    sender: 'persona',
                    text: responses[questionNumber - 1] || responses[0]
                };
                setMessages(prev => [...prev, personaResponse]);
                setQuestionNumber(prev => prev + 1);
            } else {
                // End of roleplay
                const endMessage = {
                    id: messages.length + 2,
                    sender: 'persona',
                    text: "Excellent discussion! This roleplay session is now complete. You've demonstrated strong problem-solving and communication skills."
                };
                setMessages(prev => [...prev, endMessage]);
            }
        }, 1500);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    const handleBack = () => {
        navigate('/employee/home');
    };

    const progressPercentage = (questionNumber / totalQuestions) * 100;

    return (
        <div
            className="min-h-screen flex flex-col"
            style={{
                fontFamily: 'Lato, Arial, sans-serif',
                fontWeight: 400,
                lineHeight: 1.4,
                background: 'linear-gradient(135deg, #F8F9FB 0%, #EEF2FF 50%, #F8F9FB 100%)',
            }}
        >
            {/* Header */}
            <header
                className="flex items-center justify-between px-6 py-3"
                style={{
                    background: 'linear-gradient(135deg, #1a1a4e 0%, #2d2d8a 50%, #4a4aff 100%)',
                }}
            >
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleBack}
                        className="text-white/70 hover:text-white transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <p className="text-[10px] text-blue-200 font-medium uppercase tracking-wider">MySkillProfile</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <h1 className="text-white font-bold text-lg tracking-wide">PHASE 3 : ITERATIVE CASE STUDY</h1>
                    <span
                        className="px-3 py-1 rounded-full text-xs font-semibold"
                        style={{ background: '#4a90d9', color: 'white' }}
                    >
                        In Progress
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-[10px] text-blue-200">Time Remaining</p>
                        <p className="text-white font-bold text-lg">{formatTime(timeRemaining)}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-sm transition-all shadow-md hover:shadow-lg"
                        style={{
                            backgroundColor: '#e74c3c',
                            fontWeight: 600,
                        }}
                    >
                        <LogOut size={16} />
                        End Session
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full p-6">

                {/* Persona Card */}
                <div
                    className="bg-white rounded-2xl p-6 mb-6 shadow-sm"
                    style={{ boxShadow: '0 2px 16px rgba(26, 26, 78, 0.08)' }}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            {/* Avatar */}
                            <div
                                className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold"
                                style={{ background: 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)' }}
                            >
                                {persona.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                                <h2 className="text-gray-900 font-bold text-lg">{persona.name}</h2>
                                <p className="text-gray-500 text-sm">{persona.role}</p>
                            </div>
                        </div>

                        {/* Progress */}
                        <div className="text-right">
                            <p className="text-gray-500 text-xs mb-2">Assessment Progress</p>
                            <div className="flex items-center gap-2">
                                <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{
                                            width: `${progressPercentage}%`,
                                            background: 'linear-gradient(135deg, #1a1a4e 0%, #4a4aff 100%)'
                                        }}
                                    />
                                </div>
                                <span className="text-xs text-gray-600 font-medium">{questionNumber}/{totalQuestions}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Chat Container */}
                <div
                    ref={chatContainerRef}
                    className="flex-1 bg-white rounded-2xl p-6 mb-4 overflow-y-auto shadow-sm"
                    style={{
                        boxShadow: '0 2px 16px rgba(26, 26, 78, 0.08)',
                        minHeight: '350px',
                        maxHeight: '450px'
                    }}
                >
                    <div className="space-y-6">
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                {/* Message indicator dot */}
                                {message.sender === 'persona' && (
                                    <div className="flex items-start mr-3 mt-2">
                                        <div
                                            className="w-2 h-2 rounded-full"
                                            style={{ background: '#9ca3af' }}
                                        />
                                    </div>
                                )}

                                <div
                                    className={`max-w-lg p-4 rounded-2xl ${message.sender === 'user'
                                            ? 'text-white'
                                            : 'bg-gray-50 text-gray-800 border border-gray-100'
                                        }`}
                                    style={{
                                        background: message.sender === 'user'
                                            ? 'linear-gradient(135deg, #1a9fff 0%, #4aa8ff 100%)'
                                            : undefined,
                                        lineHeight: 1.6
                                    }}
                                >
                                    <p className="text-sm">{message.text}</p>
                                </div>

                                {/* Message indicator dot for user */}
                                {message.sender === 'user' && (
                                    <div className="flex items-start ml-3 mt-2">
                                        <div
                                            className="w-2 h-2 rounded-full"
                                            style={{ background: '#4aa8ff' }}
                                        />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Input Area */}
                <div
                    className="bg-white rounded-2xl p-4 shadow-sm"
                    style={{ boxShadow: '0 2px 16px rgba(26, 26, 78, 0.08)' }}
                >
                    <div className="flex items-center gap-3">
                        <input
                            ref={inputRef}
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Type your response..."
                            className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 transition-colors"
                            style={{ fontFamily: 'Lato, Arial, sans-serif' }}
                        />
                        <button
                            onClick={handleSendMessage}
                            disabled={!inputText.trim()}
                            className="px-6 py-3 rounded-xl text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg"
                            style={{
                                background: 'linear-gradient(135deg, #1a9fff 0%, #4aa8ff 100%)',
                            }}
                        >
                            <Send size={18} />
                        </button>
                    </div>

                    {/* Status Indicators */}
                    <div className="flex items-center justify-center gap-8 mt-4 pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${micActive ? 'bg-green-500' : 'bg-red-500'}`} />
                            <Mic size={14} className="text-gray-500" />
                            <span className="text-xs text-gray-500">Mic Active</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${cameraActive ? 'bg-green-500' : 'bg-red-500'}`} />
                            <Camera size={14} className="text-gray-500" />
                            <span className="text-xs text-gray-500">Camera Active</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500" />
                            <Shield size={14} className="text-gray-500" />
                            <span className="text-xs text-gray-500">Secure Connection</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Roleplay;
