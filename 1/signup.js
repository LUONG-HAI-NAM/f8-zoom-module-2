import { showToast } from './toast.js';
import * as auth from './auth.js';

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePassword(pw) {
    if (!pw || pw.length < 6) return false;
    if (!/[A-Z]/.test(pw)) return false;
    if (!/[a-z]/.test(pw)) return false;
    if (!/[0-9]/.test(pw)) return false;
    return true;
}

document.addEventListener('DOMContentLoaded', function () {
    const container = document.getElementById('signupForm');
    if (!container) return;
    const form = container.querySelector('form');
    if (!form) return;

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        const email = ((document.getElementById('signupEmail') || {}).value || '').trim();
        const password = ((document.getElementById('signupPassword') || {}).value || '').trim();

        if (!validateEmail(email)) {
            showToast('Email không hợp lệ', 'error');
            return;
        }
        if (!validatePassword(password)) {
            showToast('Mật khẩu phải >=6 ký tự, có chữ hoa, chữ thường và chữ số', 'error');
            return;
        }

        try {
            const payload = { email, password };
            const res = await auth.apiRegister(payload);
            if (!res.ok) {
                const msg = res.data && res.data.message ? res.data.message : (res.data && res.data.error ? res.data.error : 'Đăng ký thất bại');
                showToast(msg, 'error');
                return;
            }

            showToast('Đăng ký thành công', 'success');
                const loginRes = await auth.apiLogin({ email, password });
            if (loginRes.ok && loginRes.data) {
                const token = loginRes.data.token || loginRes.data.accessToken || null;
                const user = loginRes.data.user || loginRes.data || { email };
                auth.finalizeLogin(token, user);
                const modal = document.getElementById('authModal');
                if (modal) modal.classList.remove('show');
            } else {
                showToast('Đăng nhập thất bại', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Lỗi khi đăng ký', 'error');
        }
    });
});

export default {};
