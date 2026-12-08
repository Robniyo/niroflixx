import axios from 'axios';

// The browser talks to the same site (fscholars.online/api/v1).
// Vercel (and Vite during development) forwards these requests to the server.
const api = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // wait up to 60 seconds for Render to wake up
});

export default api;