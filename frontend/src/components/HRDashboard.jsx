import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, CheckCircle, Clock, LogOut } from 'lucide-react';

const HRDashboard = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-[#F8F9FB] font-sans text-gray-900">

            {/* Navbar */}
            <header className="bg-white px-8 py-4 flex justify-between items-center shadow-sm border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#1a73e8] rounded-lg"></div>
                    <div>
                        <h1 className="text-lg font-bold">MySkillProfile</h1>
                        <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">HR Portal</p>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-red-600 transition-colors"
                >
                    <LogOut size={16} />
                    Logout
                </button>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-8 py-12">

                {/* Welcome Section */}
                <div className="mb-12">
                    <h2 className="text-3xl font-bold text-gray-900">HR Dashboard</h2>
                    <p className="text-gray-500 mt-2">Manage employees and track their assessments</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">

                    {/* My Employees */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                <Users className="text-[#1a73e8]" size={20} />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">45</span>
                        </div>
                        <h3 className="font-semibold text-gray-700 text-sm">My Employees</h3>
                        <p className="text-xs text-gray-500 mt-1">Under your management</p>
                    </div>

                    {/* Pending Assessments */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
                                <Clock className="text-orange-600" size={20} />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">12</span>
                        </div>
                        <h3 className="font-semibold text-gray-700 text-sm">Pending</h3>
                        <p className="text-xs text-gray-500 mt-1">Awaiting completion</p>
                    </div>

                    {/* Completed */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                                <CheckCircle className="text-green-600" size={20} />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">33</span>
                        </div>
                        <h3 className="font-semibold text-gray-700 text-sm">Completed</h3>
                        <p className="text-xs text-gray-500 mt-1">This month</p>
                    </div>

                    {/* New Hires */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                                <UserPlus className="text-purple-600" size={20} />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">8</span>
                        </div>
                        <h3 className="font-semibold text-gray-700 text-sm">New Hires</h3>
                        <p className="text-xs text-gray-500 mt-1">Added this month</p>
                    </div>

                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 mb-8">
                    <h3 className="font-bold text-lg text-gray-900 mb-6">Quick Actions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button className="px-6 py-4 bg-[#1a73e8] hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors text-sm">
                            Add New Employee
                        </button>
                        <button className="px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors text-sm">
                            Assign Assessment
                        </button>
                        <button className="px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors text-sm">
                            View All Reports
                        </button>
                    </div>
                </div>

                {/* Employee List */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8">
                    <h3 className="font-bold text-lg text-gray-900 mb-6">Recent Employees</h3>
                    <div className="text-center py-12 text-gray-500">
                        <Users className="mx-auto mb-4 text-gray-300" size={48} />
                        <p className="text-sm">No employees to display yet</p>
                        <p className="text-xs mt-2">Click "Add New Employee" to get started</p>
                    </div>
                </div>

            </main>
        </div>
    );
};

export default HRDashboard;
