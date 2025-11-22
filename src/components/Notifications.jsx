import React, { createContext, useContext, useEffect, useState } from 'react';
import socket, { connectSocket, disconnectSocket } from '../services/socket';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

const Toast = ({ id, title, message, onClose }) => (
  <div className="max-w-sm w-full bg-white shadow-lg rounded-lg p-4 border border-gray-200">
    <div className="flex justify-between items-start">
      <div>
        <p className="font-semibold text-gray-900">{title}</p>
        <p className="text-sm text-gray-600 mt-1">{message}</p>
      </div>
      <button onClick={() => onClose(id)} className="text-gray-400 hover:text-gray-600">✕</button>
    </div>
  </div>
);

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    // Listen to socket events when connected
    const handlePaymentSuccess = (data) => {
      addToast('Payment Successful', `Order ${data.orderId} paid.`);
    };

    const handleOrderCreated = (data) => {
      addToast('New Order', `Order ${data.orderId} received.`);
    };

    const handleGeneric = (data) => {
      addToast('Notification', data.message || JSON.stringify(data));
    };

    socket.on('payment:success', handlePaymentSuccess);
    socket.on('order:created', handleOrderCreated);
    socket.on('notification', handleGeneric);

    return () => {
      socket.off('payment:success', handlePaymentSuccess);
      socket.off('order:created', handleOrderCreated);
      socket.off('notification', handleGeneric);
    };
  }, []);

  const addToast = (title, message, ttl = 6000) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [{ id, title, message }, ...t]);
    setTimeout(() => removeToast(id), ttl);
  };

  const removeToast = (id) => setToasts((t) => t.filter(x => x.id !== id));

  return (
    <NotificationContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-50">
        {toasts.map(t => (
          <Toast key={t.id} {...t} onClose={removeToast} />
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;