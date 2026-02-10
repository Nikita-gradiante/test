/**
 * Authentication Module
 * Handles login, logout, and token management
 */

const API_BASE_URL = window.location.origin;

// Check if user is authenticated
function isAuthenticated() {
    return localStorage.getItem('token') !== null;
}

// Get stored token
function getToken() {
    return localStorage.getItem('token');
}

// Get user role
function getRole() {
    return localStorage.getItem('role');
}

// Get user name
function getUserName() {
    return localStorage.getItem('userName') || 'User';
}

// Get user email
function getUserEmail() {
    return localStorage.getItem('userEmail') || '';
}

// Store auth data
function setAuthData(token, role, userName, userEmail) {
    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    if (userName) localStorage.setItem('userName', userName);
    if (userEmail) localStorage.setItem('userEmail', userEmail);
}

// Clear auth data
function clearAuthData() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
}

// Redirect based on role
function redirectToDashboard(role) {
    switch (role) {
        case 'admin':
            window.location.href = '/admin/dashboard';
            break;
        case 'hr':
            window.location.href = '/hr/dashboard';
            break;
        case 'employee':
            window.location.href = '/employee/dashboard';
            break;
        default:
            window.location.href = '/login';
    }
}

// Login function
async function login(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Login failed');
        }

        // Store auth data
        setAuthData(data.access_token, data.role, data.first_name, email);

        // Redirect to welcome page
        window.location.href = '/welcome';

        return { success: true, data };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, error: error.message };
    }
}

// Logout function
function logout() {
    clearAuthData();
    window.location.href = '/login';
}

// Check auth and redirect if not authenticated
function requireAuth(allowedRoles = null) {
    if (!isAuthenticated()) {
        window.location.href = '/login';
        return false;
    }

    if (allowedRoles && !allowedRoles.includes(getRole())) {
        redirectToDashboard(getRole());
        return false;
    }

    return true;
}

// Redirect to dashboard if already logged in
function redirectIfAuthenticated() {
    if (isAuthenticated()) {
        redirectToDashboard(getRole());
        return true;
    }
    return false;
}

// Make authenticated API request
async function authFetch(url, options = {}) {
    const token = getToken();

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${url}`, {
            ...options,
            headers,
        });

        if (response.status === 401) {
            // Token expired or invalid
            clearAuthData();
            window.location.href = '/login';
            return null;
        }

        return response;
    } catch (error) {
        console.error('API request error:', error);
        throw error;
    }
}

// Export for use in other scripts
window.Auth = {
    isAuthenticated,
    getToken,
    getRole,
    getUserName,
    getUserEmail,
    login,
    logout,
    requireAuth,
    redirectIfAuthenticated,
    authFetch,
    redirectToDashboard
};
