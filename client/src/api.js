const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export function setToken(token) {
  localStorage.setItem('notes_token', token);
}
export function getToken() {
  return localStorage.getItem('notes_token');
}
export function clearToken() {
  localStorage.removeItem('notes_token');
}

export async function api(path, method='GET', body=null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${API}/api${path}`, opts);
  try {
    return await res.json();
  } catch (e) {
    return {};
  }
}
export { API as apiUrl };
