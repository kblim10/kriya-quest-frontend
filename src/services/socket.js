import { io } from 'socket.io-client';

// Socket.IO client instance
let socket = null;

// Get backend URL from environment or fallback
const getSocketURL = () => {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl) {
    return apiUrl.replace(/\/api\/?$/, '');
  }
  return 'https://kriya-quest-backend-f2ef5ddc0cc7.herokuapp.com';
};

const SOCKET_URL = getSocketURL();

/**
 * Initialize Socket.IO connection
 */
export const initializeSocket = () => {
  if (socket && socket.connected) {
    console.log('Socket already connected');
    return socket;
  }

  socket = io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5
  });

  socket.on('connect', () => {
    console.log('✅ Socket connected:', socket.id);
    
    // Join user-specific room and role room
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        if (user && user._id && user.role) {
          socket.emit('join', user._id);
          socket.emit('join_role', user.role);
          console.log(`👤 Joined rooms: user_${user._id}, role_${user.role}`);
        }
      }
    } catch (err) {
      console.error('Error joining socket rooms:', err);
    }
  });

  socket.on('disconnect', (reason) => {
    console.log('❌ Socket disconnected:', reason);
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  return socket;
};

/**
 * Get current socket instance
 */
export const getSocket = () => {
  if (!socket) {
    return initializeSocket();
  }
  return socket;
};

/**
 * Disconnect socket
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log('Socket disconnected manually');
  }
};

/**
 * Listen to socket events
 */
export const onSocketEvent = (event, callback) => {
  const currentSocket = getSocket();
  currentSocket.on(event, callback);
};

/**
 * Remove socket event listener
 */
export const offSocketEvent = (event, callback) => {
  const currentSocket = getSocket();
  if (callback) {
    currentSocket.off(event, callback);
  } else {
    currentSocket.off(event);
  }
};

/**
 * Emit socket event
 */
export const emitSocketEvent = (event, data) => {
  const currentSocket = getSocket();
  currentSocket.emit(event, data);
};

// Notification event types (match backend)
export const NotificationEvents = {
  ORDER_CREATED: 'order:created',
  ORDER_CONFIRMED: 'order:confirmed',
  ORDER_UPDATED: 'order:updated',
  ORDER_CANCELLED: 'order:cancelled',
  ORDER_COMPLETED: 'order:completed',
  PRODUCT_APPROVED: 'product:approved',
  PRODUCT_REJECTED: 'product:rejected',
  INVITE_RECEIVED: 'invite:received',
  PAYMENT_SUCCESS: 'payment:success',
  PAYMENT_PENDING: 'payment:pending',
  PAYMENT_FAILED: 'payment:failed',
  COIN_EARNED: 'coin:earned',
  COIN_SPENT: 'coin:spent',
  NOTIFICATION: 'notification'
};

export default {
  initializeSocket,
  getSocket,
  disconnectSocket,
  onSocketEvent,
  offSocketEvent,
  emitSocketEvent,
  NotificationEvents
};