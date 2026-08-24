// Same-origin: the backend serves this frontend, so API calls are relative.
const API = "";

export function apiFetch(path, init = {}) {
  const url = path.startsWith("http") ? path : `${API}${path}`;
  return fetch(url, { credentials: "include", ...init });
}

export { API };
