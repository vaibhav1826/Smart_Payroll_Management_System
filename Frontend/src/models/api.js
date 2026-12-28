const API_ORIGIN = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const BASE = API_ORIGIN + '/api';
const TOKEN_KEY = 'shiv_auth_token';

export function getAuthToken() {
    try {
        return localStorage.getItem(TOKEN_KEY) || '';
    } catch {
        return '';
    }
}

export function setAuthToken(token) {
    try {
        if (token) localStorage.setItem(TOKEN_KEY, token);
    } catch { }
}

export function clearAuthToken() {
    try {
        localStorage.removeItem(TOKEN_KEY);
    } catch { }
}

export function resolveUploadUrl(val) {
    if (!val) return '';
    if (val.startsWith('http://') || val.startsWith('https://')) return val;
    if (val.startsWith('/')) return `${API_ORIGIN}${val}`;
    return `${API_ORIGIN}/uploads/employees/${val}`;
}

async function request(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (!options.isFormData && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
    }
    const token = getAuthToken();
    if (token && !headers['Authorization']) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const fetchOptions = {
        credentials: 'include',
        headers,
        ...options,
    };
    delete fetchOptions.isFormData;

    const res = await fetch(`${BASE}${path}`, fetchOptions);
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
        clearAuthToken();
    }
    if (!res.ok) throw new Error(data.message || data.error || `Request failed: ${res.status}`);
    return data;
}

export const api = {
    get: (path, params) => {
        const cleanParams = params
            ? Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
            : null;
        const qs = cleanParams && Object.keys(cleanParams).length ? '?' + new URLSearchParams(cleanParams).toString() : '';
        return request(`${path}${qs}`);
    },
    post: (path, body, isFormData = false) => request(path, { method: 'POST', body: isFormData ? body : JSON.stringify(body), isFormData }),
    put: (path, body, isFormData = false) => request(path, { method: 'PUT', body: isFormData ? body : JSON.stringify(body), isFormData }),
    delete: (path) => request(path, { method: 'DELETE' }),
};
