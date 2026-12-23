import { MAX_PAGE_SIZE } from '../../shared/readings.js';
import { userTimeZone } from './dates.js';

/** An error from the API. `fields` maps a form field to its message. */
export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

async function request(method, path, body) {
  const headers = { 'X-Timezone': userTimeZone };
  if (body) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.');
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.message ?? 'Something went wrong. Please try again.',
      data?.fields,
    );
  }
  return data;
}

export const api = {
  register: (details) => request('POST', '/auth/register', details),
  login: (details) => request('POST', '/auth/login', details),
  logout: () => request('POST', '/auth/logout'),
  getCurrentUser: () => request('GET', '/auth/me'),

  getMonthReadings: async (month) => {
    const { readings } = await request('GET', `/readings?month=${month}&limit=${MAX_PAGE_SIZE}`);
    return readings;
  },
  getReadingsPage: (page) => request('GET', `/readings?page=${page}&limit=20`),
  addReading: (reading) => request('POST', '/readings', reading),
  updateReading: (id, reading) => request('PUT', `/readings/${id}`, reading),
  deleteReading: (id) => request('DELETE', `/readings/${id}`),

  getReport: (type, date) => request('GET', `/reports/${type}?date=${date}`),
};
