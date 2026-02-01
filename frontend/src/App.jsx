import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import EmployeeHome from './components/EmployeeHome';
import SystemCheck from './components/SystemCheck';
import AssessmentLayout from './layouts/AssessmentLayout'; // <--- Import Wrapper
import ActiveAssessment from './components/ActiveAssessment';
import AdminDashboard from './components/AdminDashboard';
import HRDashboard from './components/HRDashboard';
import ProctorCheck from './components/ProctorCheck';
import Roleplay from './components/Roleplay';

function App() {
  return (
    <Router>
      <Routes>
        {/* Redirect root URL "/" to "/login" */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* The Login Page */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes (We will add checks here later) */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/hr" element={<HRDashboard />} />
        <Route path="/hr/dashboard" element={<HRDashboard />} />
        <Route path="/employee" element={<EmployeeHome />} />
        <Route path="/employee/dashboard" element={<EmployeeHome />} />
        <Route path="/employee/context" element={<SystemCheck />} />
        <Route path="/employee/proctor-check" element={<ProctorCheck />} />
        <Route path="/employee/roleplay" element={<Roleplay />} />
        <Route path="/assessment/active" element={<ActiveAssessment />} />
      </Routes>
    </Router>
  );
}

export default App;