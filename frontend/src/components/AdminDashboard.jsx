import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserCheck, FileText, Settings, LogOut } from 'lucide-react';

const AdminDashboard = () => {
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
                        <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Admin Portal</p>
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
                    <h2 className="text-3xl font-bold text-gray-900">Admin Dashboard</h2>
                    <p className="text-gray-500 mt-2">Manage users, assessments, and system settings</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">

                    {/* Total Users */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                <Users className="text-[#1a73e8]" size={20} />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">156</span>
                        </div>
                        <h3 className="font-semibold text-gray-700 text-sm">Total Users</h3>
                        <p className="text-xs text-gray-500 mt-1">Active accounts</p>
                    </div>

                    {/* HR Managers */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                                <UserCheck className="text-purple-600" size={20} />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">23</span>
                        </div>
                        <h3 className="font-semibold text-gray-700 text-sm">HR Managers</h3>
                        <p className="text-xs text-gray-500 mt-1">Active HR users</p>
                    </div>

                    {/* Employees */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                                <Users className="text-green-600" size={20} />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">133</span>
                        </div>
                        <h3 className="font-semibold text-gray-700 text-sm">Employees</h3>
                        <p className="text-xs text-gray-500 mt-1">Total candidates</p>
                    </div>

                    {/* Assessments */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
                                <FileText className="text-orange-600" size={20} />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">87</span>
                        </div>
                        <h3 className="font-semibold text-gray-700 text-sm">Assessments</h3>
                        <p className="text-xs text-gray-500 mt-1">Completed this month</p>
                    </div>

                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8">
                    <h3 className="font-bold text-lg text-gray-900 mb-6">Quick Actions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button className="px-6 py-4 bg-[#1a73e8] hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors text-sm">
                            Create New User
                        </button>
                        <button className="px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors text-sm">
                            View All Users
                        </button>
                        <button className="px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors text-sm">
                            System Settings
                        </button>
                    </div>
                </div>

            </main>
        </div>
    );
};

export default AdminDashboard;
