import axios from 'axios';

const api = axios.create({
  // We are putting the URL directly here to bypass Vercel's environment variable restrictions.
  baseURL: 'https://niroflixx.onrender.com/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;