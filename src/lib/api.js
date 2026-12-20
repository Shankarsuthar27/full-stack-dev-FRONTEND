const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function apiRequest(path, { method = 'GET', body, getToken } = {}) {
  const token = await getToken();

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const code = data?.error?.code || 'API_ERROR';
    const message = data?.error?.message || `Request failed (${res.status})`;
    throw new ApiError(res.status, code, message);
  }

  return data;
}

export function fetchLists(getToken) {
  return apiRequest('/api/lists', { getToken });
}

export function createList(getToken, payload) {
  return apiRequest('/api/lists', { method: 'POST', body: payload, getToken });
}

export function updateList(getToken, id, payload) {
  return apiRequest(`/api/lists/${id}`, { method: 'PATCH', body: payload, getToken });
}

export function deleteList(getToken, id) {
  return apiRequest(`/api/lists/${id}`, { method: 'DELETE', getToken });
}

export function fetchTasks(getToken, params = {}) {
  const search = new URLSearchParams();
  if (params.view) search.set('view', params.view);
  if (params.listId) search.set('listId', params.listId);
  if (params.priority) search.set('priority', params.priority);
  if (params.q) search.set('q', params.q);
  if (params.sort) search.set('sort', params.sort);

  const qs = search.toString();
  return apiRequest(`/api/tasks${qs ? `?${qs}` : ''}`, { getToken });
}

export function createTask(getToken, payload) {
  return apiRequest('/api/tasks', { method: 'POST', body: payload, getToken });
}

export function updateTask(getToken, id, payload) {
  return apiRequest(`/api/tasks/${id}`, { method: 'PATCH', body: payload, getToken });
}

export function deleteTask(getToken, id) {
  return apiRequest(`/api/tasks/${id}`, { method: 'DELETE', getToken });
}

export function clearCompletedTasks(getToken) {
  return apiRequest('/api/tasks/completed', { method: 'DELETE', getToken });
}
