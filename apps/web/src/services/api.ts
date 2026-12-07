import axios from 'axios';

const api = axios.create({
  baseURL: 'https://niroflixx.onrender.com/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // <--- WAIT 60 SECONDS FOR RENDER TO WAKE UP
});

export default api;