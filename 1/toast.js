const containerId = 'toastContainer';

function ensureContainer() {
    let c = document.getElementById(containerId);
    if (!c) {
        c = document.createElement('div');
        c.id = containerId;
        c.style.position = 'fixed';
        c.style.right = '16px';
        c.style.top = '16px';
        c.style.zIndex = 10000;
        c.style.display = 'flex';
        c.style.flexDirection = 'column';
        c.style.gap = '8px';
        document.body.appendChild(c);
    }
    return c;
}

export function showToast(message, type = 'info', timeout = 3000) {
    const c = ensureContainer();
    const t = document.createElement('div');
    t.className = 'toast toast-' + type;
    t.textContent = message;
    t.style.padding = '10px 14px';
    t.style.borderRadius = '8px';
    t.style.background = type === 'error' ? 'rgba(255,80,80,0.12)' : type === 'success' ? 'rgba(40,200,120,0.12)' : 'rgba(255,255,255,0.03)';
    t.style.color = 'var(--text-primary, #fff)';
    t.style.backdropFilter = 'blur(4px)';
    t.style.boxShadow = '0 6px 18px rgba(0,0,0,0.6)';
    c.appendChild(t);
    setTimeout(() => {
        t.style.opacity = '0';
        t.style.transition = 'opacity 240ms ease';
        setTimeout(() => t.remove(), 260);
    }, timeout);
}

export default { showToast };
