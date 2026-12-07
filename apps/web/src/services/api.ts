import axios from 'axios';

const api = axios.create({
  baseURL: 'https://niroflixx.onrender.com/api/v1',
  withCredentials: true, // <--- THIS IS CRUCIAL
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;