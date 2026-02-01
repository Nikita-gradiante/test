import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Eye, EyeOff } from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!agreeTerms) {
      alert('Please agree to the Terms & Conditions');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || 'Login failed');
        setLoading(false);
        return;
      }

      // Store token and user data
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('role', data.role);

      console.log('Login successful:', data);

      // Navigate based on role
      if (data.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (data.role === 'hr') {
        navigate('/hr/dashboard');
      } else if (data.role === 'employee') {
        navigate('/employee/dashboard');
      }

    } catch (error) {
      console.error('Login error:', error);
      alert('Network error. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{
        fontFamily: 'Lato, Arial, sans-serif',
        background: 'linear-gradient(135deg, #1a1a4e 0%, #2d2d8a 25%, #4a4aff 50%, #2d2d8a 75%, #1a1a4e 100%)',
      }}
    >
      {/* Title */}
      <h1
        className="text-white text-3xl md:text-4xl mb-10 text-center"
        style={{
          fontWeight: 700,
          fontStyle: 'bold',
          lineHeight: 1.2,
        }}
      >
        Welcome to Your AI Gateway
      </h1>

      {/* Login Card */}
      <div
        className="w-full max-w-md rounded-xl p-8"
        style={{
          backgroundColor: 'rgba(30, 30, 80, 0.85)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <form onSubmit={handleLogin} className="space-y-5">

          {/* User ID Input */}
          <div>
            <input
              type="email"
              name="email"
              placeholder="Enter User ID"
              className="w-full px-4 py-3.5 rounded-lg outline-none transition-all text-sm"
              style={{
                backgroundColor: 'rgba(45, 45, 100, 0.9)',
                border: '1px solid rgba(100, 100, 180, 0.4)',
                color: '#e0e0e0',
                fontFamily: 'Lato, Arial, sans-serif',
              }}
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Password Input */}
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Enter password"
              className="w-full px-4 py-3.5 pr-12 rounded-lg outline-none transition-all text-sm"
              style={{
                backgroundColor: 'rgba(45, 45, 100, 0.9)',
                border: '1px solid rgba(100, 100, 180, 0.4)',
                color: '#e0e0e0',
                fontFamily: 'Lato, Arial, sans-serif',
              }}
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-gray-500 bg-transparent accent-green-500"
              />
              <span className="text-gray-300 text-sm" style={{ fontFamily: 'Lato, Arial, sans-serif' }}>
                Remember me
              </span>
            </label>
            <a
              href="#"
              className="text-sm hover:underline"
              style={{
                color: '#7ecfff',
                fontFamily: 'Lato, Arial, sans-serif',
              }}
            >
              Forgot Password?
            </a>
          </div>

          {/* Terms & Conditions */}
          <div className="flex justify-center items-center pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 rounded border-gray-500 bg-transparent accent-green-500"
              />
              <span className="text-gray-300 text-sm" style={{ fontFamily: 'Lato, Arial, sans-serif' }}>
                I agree to the{' '}
                <a
                  href="#"
                  className="hover:underline"
                  style={{ color: '#7ecfff' }}
                >
                  Terms & Conditions
                </a>
              </span>
            </label>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-lg font-bold transition-all duration-200 flex justify-center items-center text-sm mt-4"
            style={{
              backgroundColor: '#4CAF50',
              color: 'white',
              fontFamily: 'Lato, Arial, sans-serif',
              fontWeight: 700,
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#45a049'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#4CAF50'}
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Sign In'}
          </button>

        </form>
      </div>
    </div>
  );
};

export default LoginPage;