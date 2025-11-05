import { showToast } from './toast.js';
import * as auth from './auth.js';

document.addEventListener('DOMContentLoaded', function () {
    const container = document.getElementById('loginForm');
    if (!container) return;
    const form = container.querySelector('form');
    if (!form) return;

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        const email = ((document.getElementById('loginEmail') || {}).value || '').trim();
        const password = ((document.getElementById('loginPassword') || {}).value || '').trim();

        if (!email || !password) {
            showToast('Vui lòng nhập email và mật khẩu', 'error');
            return;
        }

        try {
            const res = await auth.apiLogin({ email, password });
            if (!res.ok) {
                const msg = res.data && res.data.message ? res.data.message : 'Đăng nhập thất bại';
                showToast(msg, 'error');
                return;
            }

            const token = res.data.token || res.data.accessToken || null;
            const user = res.data.user || res.data || { email };
            auth.finalizeLogin(token, user);
            const modal = document.getElementById('authModal');
            if (modal) modal.classList.remove('show');
        } catch (err) {
            console.error(err);
            showToast('Lỗi khi đăng nhập', 'error');
        }
    });
});

export default {};
