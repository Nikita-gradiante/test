import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Info, Play, FileText, User, Settings, HelpCircle, LogOut } from 'lucide-react';

const EmployeeHome = () => {
  const navigate = useNavigate();
  // In a real app, this comes from the Backend API (GET /employee/dashboard)
  const candidateName = "Praneeth";
  const roleTitle = "Associate PM to Product Manager";

  const handleStartAssessment = () => {
    // Navigate to the next step in the flow (Phase 1)
    console.log("Starting Assessment...");
    navigate('/employee/context'); // Matches "Confirm Context" in your flow
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  // Open chatbot in new tab
  const openChatbot = () => {
    const userEmail = localStorage.getItem('userEmail') || 'employee@example.com';
    const userName = localStorage.getItem('userName') || candidateName;
    const chatbotUrl = `http://localhost:8000/chatbot/?user=${encodeURIComponent(userEmail)}&name=${encodeURIComponent(userName)}`;
    window.open(chatbotUrl, '_blank');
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

      {/* --- Navbar --- */}
      <header
        className="px-8 py-5 flex items-center justify-between"
        style={{
          background: 'linear-gradient(135deg, #1a1a4e 0%, #2d2d8a 50%, #4a4aff 100%)',
        }}
      >
        <div className="flex items-center gap-3">
          {/* Logo Placeholder */}
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">M</span>
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight text-white" style={{ fontWeight: 700 }}>MySkillProfile</h1>
            <p className="text-[10px] text-blue-200 font-medium uppercase tracking-wider">Candidate Portal</p>
          </div>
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
      </header>

      {/* --- Main Content --- */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-8 py-8">

        {/* Welcome Header */}
        <div className="mb-8">
          <h2
            className="text-3xl text-gray-900"
            style={{ fontWeight: 700 }}
          >
            Welcome, {candidateName}!
          </h2>
          <p className="text-gray-500 mt-1">You're on track for your next career milestone</p>
        </div>

        {/* --- Main Assessment Card --- */}
        <div
          className="bg-white rounded-2xl shadow-sm border border-gray-100 flex overflow-hidden mb-12 min-h-[320px]"
          style={{ boxShadow: '0 4px 20px rgba(26, 26, 78, 0.08)' }}
        >

          {/* Left Panel: Instructions Header */}
          <div
            className="w-1/3 border-r border-gray-100 p-8"
            style={{
              background: 'linear-gradient(180deg, #f8f9ff 0%, #ffffff 100%)',
            }}
          >
            <h3 className="text-lg text-gray-900" style={{ fontWeight: 700 }}>Assessment Instructions</h3>
            {/* Placeholder for future instruction text */}
            <div className="mt-4 space-y-2">
              <div className="h-2 w-3/4 bg-blue-50 rounded"></div>
              <div className="h-2 w-1/2 bg-blue-50 rounded"></div>
            </div>
          </div>

          {/* Right Panel: Assessment Details */}
          <div className="w-2/3 p-8 flex flex-col justify-center bg-white">

            {/* Badges */}
            <div className="flex gap-3 mb-4">
              <span
                className="text-[10px] px-3 py-1 rounded-full uppercase tracking-wide"
                style={{
                  background: 'linear-gradient(135deg, #1a1a4e 0%, #2d2d8a 100%)',
                  color: 'white',
                  fontWeight: 700,
                }}
              >
                Active Assessment
              </span>
              <span className="bg-green-50 text-green-600 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                Ready to Start
              </span>
            </div>

            {/* Title & Desc */}
            <h3 className="text-2xl text-gray-900 mb-3" style={{ fontWeight: 700 }}>{roleTitle}</h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-8 max-w-xl">
              This AI-driven evaluation analyzes your readiness for senior leadership.
              You'll navigate 5 real-world situational modules focussed on product strategy,
              stakeholder management, and data informed decision making.
            </p>

            {/* Stats Grid */}
            <div className="flex gap-12 mb-8 text-xs text-gray-700" style={{ fontWeight: 600 }}>
              <div className="flex flex-col gap-1">
                <span className="text-gray-400 font-normal">Duration</span>
                ~45 Minutes
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-gray-400 font-normal">Format</span>
                Situational Modules
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-gray-400 font-normal">Difficulty</span>
                AI-Adaptive
              </div>
            </div>

            {/* Start Button */}
            <button
              onClick={handleStartAssessment}
              className="w-full text-white py-3.5 rounded-lg transition-all shadow-sm text-sm"
              style={{
                background: 'linear-gradient(135deg, #1a1a4e 0%, #2d2d8a 50%, #4a4aff 100%)',
                fontWeight: 700,
              }}
            >
              Start Assessment Now
            </button>
          </div>
        </div>

        {/* --- Bottom Cards (Overview) --- */}
        <h3 className="text-lg text-gray-900 mb-4" style={{ fontWeight: 700 }}>Assessment Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Card 1 - AI Interview (Clickable) */}
          <div
            onClick={() => navigate('/employee/proctor-check')}
            className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer hover:border-blue-200"
            style={{ boxShadow: '0 2px 12px rgba(26, 26, 78, 0.06)' }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center mb-4"
              style={{ background: 'linear-gradient(135deg, #1a1a4e 0%, #4a4aff 100%)' }}
            >
              <Info size={18} strokeWidth={2.5} className="text-white" />
            </div>
            <h4 className="text-gray-900 text-sm mb-1" style={{ fontWeight: 700 }}>AI Interview</h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              Detailed walkthrough of the evaluation and AI scoring process.
            </p>
          </div>

          {/* Card 2 - Case Study (Opens Chatbot) */}
          <div
            onClick={openChatbot}
            className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer hover:border-purple-200"
            style={{ boxShadow: '0 2px 12px rgba(26, 26, 78, 0.06)' }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center mb-4"
              style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%)' }}
            >
              <FileText size={18} strokeWidth={2.5} className="text-white" />
            </div>
            <h4 className="text-gray-900 text-sm mb-1" style={{ fontWeight: 700 }}>Case Study</h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              Start the AI-powered case study interview. Opens in a new window.
            </p>
          </div>

          {/* Card 3 - Roleplay (Clickable) */}
          <div
            onClick={() => navigate('/employee/roleplay')}
            className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer hover:border-orange-200"
            style={{ boxShadow: '0 2px 12px rgba(26, 26, 78, 0.06)' }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center mb-4"
              style={{ background: 'linear-gradient(135deg, #ea580c 0%, #fb923c 100%)' }}
            >
              <User size={18} strokeWidth={2.5} className="text-white" />
            </div>
            <h4 className="text-gray-900 text-sm mb-1" style={{ fontWeight: 700 }}>Realtime AI Role Play</h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              Interactive roleplay with AI personas to practice real scenarios.
            </p>
          </div>

        </div>
      </main>

      {/* --- Footer --- */}
      <footer
        className="px-8 py-6 border-t mt-auto"
        style={{
          background: 'linear-gradient(135deg, #1a1a4e 0%, #2d2d8a 50%, #4a4aff 100%)',
          borderColor: 'transparent',
        }}
      >
        <div className="max-w-6xl mx-auto w-full flex gap-6 text-sm text-white/70 font-medium">
          <button className="hover:text-white flex items-center gap-2 transition-colors">
            Settings
          </button>
          <button className="hover:text-white flex items-center gap-2 transition-colors">
            Help Centre
          </button>
        </div>
      </footer>
    </div>
  );
};

export default EmployeeHome;