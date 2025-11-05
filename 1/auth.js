import { showToast } from './toast.js';

const API_BASE = window.__API_BASE_URL || '';
const ENDPOINTS = {
    register: API_BASE + '/Auth/Register',
    login: API_BASE + '/Auth/Login',
    logout: API_BASE + '/Auth/Logout'
};

function saveAuthData(token, user) {
    if (token) localStorage.setItem('authToken', token);
    if (user) localStorage.setItem('authUser', JSON.stringify(user));
}

function clearAuthData() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
}

export function getCurrentUser() {
    try {
        const raw = localStorage.getItem('authUser');
        return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
}

export function isLoggedIn() {
    return !!localStorage.getItem('authToken');
}

export async function apiRegister(payload) {
    if (window.__USE_LOCAL_AUTH_MOCK) {
        return mockApiRegister(payload);
    }

    try {
        const res = await fetch(ENDPOINTS.register, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => null);
        if (!res.ok && (res.status === 404 || res.status === 405) && !window.__DISABLE_API_FALLBACK) {
            return mockApiRegister(payload);
        }
        return { ok: res.ok, status: res.status, data };
    } catch (e) {
        if (!window.__DISABLE_API_FALLBACK) return mockApiRegister(payload);
        return { ok: false, status: 0, data: null };
    }
}

export async function apiLogin(payload) {
    if (window.__USE_LOCAL_AUTH_MOCK) {
        return mockApiLogin(payload);
    }

    try {
        const res = await fetch(ENDPOINTS.login, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => null);
        if (!res.ok && (res.status === 404 || res.status === 405) && !window.__DISABLE_API_FALLBACK) {
            return mockApiLogin(payload);
        }
        return { ok: res.ok, status: res.status, data };
    } catch (e) {
        if (!window.__DISABLE_API_FALLBACK) return mockApiLogin(payload);
        return { ok: false, status: 0, data: null };
    }
}

export async function apiLogout() {
    const token = localStorage.getItem('authToken');
    try {
        await fetch(ENDPOINTS.logout, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...(token ? { 'Authorization': 'Bearer ' + token } : {}) }
        });
    } catch (e) {
        
    }
    clearAuthData();
}

/* ----------------- Local mock implementation ----------------- */
function mockUsersKey() { return '_mock_auth_users_v1'; }

function loadMockUsers() {
    try {
        const raw = localStorage.getItem(mockUsersKey());
        return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
}

function saveMockUsers(users) {
    localStorage.setItem(mockUsersKey(), JSON.stringify(users));
}

function mockApiRegister(payload) {
    const users = loadMockUsers();
    const email = (payload.email || '').toLowerCase();
    if (users.find(u => u.email === email)) {
        return Promise.resolve({ ok: false, status: 409, data: { message: 'Email đã tồn tại' } });
    }
    const id = 'u_' + Math.random().toString(36).slice(2,9);
    const user = { id, email, displayName: payload.displayName || email.split('@')[0], avatarUrl: '', password: payload.password };
    users.push(user);
    saveMockUsers(users);
    return Promise.resolve({ ok: true, status: 201, data: { message: 'Created' } });
}

function mockApiLogin(payload) {
    const users = loadMockUsers();
    const email = (payload.email || '').toLowerCase();
    const user = users.find(u => u.email === email && u.password === payload.password);
    if (!user) return Promise.resolve({ ok: false, status: 401, data: { message: 'Sai email hoặc mật khẩu' } });
    const token = 'mocktk_' + Math.random().toString(36).slice(2,12);
    const safeUser = { id: user.id, email: user.email, displayName: user.displayName, avatarUrl: user.avatarUrl };
    return Promise.resolve({ ok: true, status: 200, data: { token, user: safeUser } });
}


export function applyAuthToHeader() {
    const authButtons = document.querySelector('.auth-buttons');
    const userAvatarBtn = document.getElementById('userAvatar');
    const userDropdown = document.getElementById('userDropdown');
    const logoutBtn = document.getElementById('logoutBtn');

    const user = getCurrentUser();
    if (user) {
        if (authButtons) authButtons.style.display = 'none';
        if (userAvatarBtn) {
            userAvatarBtn.style.display = 'inline-flex';
            const img = userAvatarBtn.querySelector('img');
            if (img && user.avatarUrl) img.src = user.avatarUrl;
            userAvatarBtn.title = user.displayName || user.email || '';
        }
        if (userDropdown) userDropdown.classList.remove('show');
    } else {
        if (authButtons) authButtons.style.display = '';
        if (userAvatarBtn) userAvatarBtn.style.display = 'none';
        if (userDropdown) userDropdown.classList.remove('show');
    }
}
export function finalizeLogin(token, user) {
    saveAuthData(token, user);
    applyAuthToHeader();
    showToast('Login successful', 'success');
}

export async function logoutAndRedirect() {
    await apiLogout();
    applyAuthToHeader();
    window.location.href = window.location.pathname;
}
document.addEventListener('DOMContentLoaded', () => {
    applyAuthToHeader();
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', async () => {
        await apiLogout();
        applyAuthToHeader();
        showToast('Logged out', 'info');
        window.location.href = window.location.pathname;
    });
});

export default { apiRegister, apiLogin, apiLogout, finalizeLogin, getCurrentUser };
