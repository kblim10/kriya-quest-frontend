import { io } from 'socket.io-client';
import api from './api';

// Determine backend origin from API baseURL (remove "/api" suffix if present)
const apiBase = import.meta.env.VITE_API_URL || api.defaults.baseURL || 'https://kriya-quest-backend-f2ef5ddc0cc7.herokuapp.com/api';
const backendOrigin = apiBase.replace(/\/api\/?$/, '');

// Create socket instance
const socket = io(backendOrigin, {
  autoConnect: false,
  transports: ['websocket']
});

export function connectSocket(user) {
  if (!user) return socket;

  if (!socket.connected) {
    socket.connect();
  }

  // join personal room and role room
  socket.emit('join', user._id || user.id || user.userId);
  socket.emit('join_role', user.role);

  return socket;
}

export function disconnectSocket() {
  if (socket.connected) socket.disconnect();
}

export default socket;