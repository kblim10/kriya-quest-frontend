import { useEffect } from 'react';
import { initializeSocket, disconnectSocket, onSocketEvent, offSocketEvent, NotificationEvents } from '../services/socket';
import { toast } from 'react-hot-toast';

const SocketManager = () => {
  useEffect(() => {
    // Initialize socket connection
    const socket = initializeSocket();

    // Order notifications
    onSocketEvent(NotificationEvents.ORDER_CREATED, (data) => {
      toast.success(`🛍️ ${data.title || 'New Order!'}\n${data.message}`, {
        duration: 5000,
        icon: '🔔'
      });
      // Optionally refetch orders
      window.dispatchEvent(new CustomEvent('order-created', { detail: data }));
    });

    onSocketEvent(NotificationEvents.ORDER_CONFIRMED, (data) => {
      toast.success(`✅ ${data.title || 'Order Confirmed!'}\n${data.message}`, {
        duration: 5000
      });
      window.dispatchEvent(new CustomEvent('order-confirmed', { detail: data }));
    });

    onSocketEvent(NotificationEvents.ORDER_UPDATED, (data) => {
      toast.info(`📦 ${data.title || 'Order Updated'}\n${data.message}`, {
        duration: 4000
      });
      window.dispatchEvent(new CustomEvent('order-updated', { detail: data }));
    });

    onSocketEvent(NotificationEvents.ORDER_COMPLETED, (data) => {
      toast.success(`🎉 ${data.title || 'Order Completed!'}\n${data.message}`, {
        duration: 5000
      });
    });

    onSocketEvent(NotificationEvents.ORDER_CANCELLED, (data) => {
      toast.error(`❌ ${data.title || 'Order Cancelled'}\n${data.message}`, {
        duration: 4000
      });
    });

    // Payment notifications
    onSocketEvent(NotificationEvents.PAYMENT_SUCCESS, (data) => {
      toast.success(`💳 ${data.title || 'Payment Successful!'}\n${data.message}`, {
        duration: 6000,
        icon: '✅'
      });
      window.dispatchEvent(new CustomEvent('payment-success', { detail: data }));
    });

    onSocketEvent(NotificationEvents.PAYMENT_PENDING, (data) => {
      toast.loading(`⏳ ${data.title || 'Payment Pending'}\n${data.message}`, {
        duration: 4000
      });
    });

    onSocketEvent(NotificationEvents.PAYMENT_FAILED, (data) => {
      toast.error(`❌ ${data.title || 'Payment Failed'}\n${data.message}`, {
        duration: 5000
      });
    });

    // Product notifications
    onSocketEvent(NotificationEvents.PRODUCT_APPROVED, (data) => {
      toast.success(`✅ ${data.title || 'Product Approved!'}\n${data.message}`, {
        duration: 5000
      });
    });

    onSocketEvent(NotificationEvents.PRODUCT_REJECTED, (data) => {
      toast.error(`❌ ${data.title || 'Product Rejected'}\n${data.message}`, {
        duration: 5000
      });
    });

    // Coin notifications
    onSocketEvent(NotificationEvents.COIN_EARNED, (data) => {
      toast.success(`🪙 ${data.title || 'Coins Earned!'}\n${data.message}`, {
        duration: 4000,
        icon: '💰'
      });
    });

    onSocketEvent(NotificationEvents.COIN_SPENT, (data) => {
      toast(`🪙 ${data.title || 'Coins Spent'}\n${data.message}`, {
        duration: 3000,
        icon: '💸'
      });
    });

    // Invite notifications
    onSocketEvent(NotificationEvents.INVITE_RECEIVED, (data) => {
      toast.success(`📧 ${data.title || 'Invite Received!'}\n${data.message}`, {
        duration: 5000
      });
    });

    // Generic notifications
    onSocketEvent(NotificationEvents.NOTIFICATION, (data) => {
      const toastType = data.type || 'default';
      const toastFn = toast[toastType] || toast;
      toastFn(`${data.title || 'Notification'}\n${data.message}`, {
        duration: 4000
      });
    });

    // Cleanup on unmount
    return () => {
      // Remove all event listeners
      Object.values(NotificationEvents).forEach(event => {
        offSocketEvent(event);
      });
      
      // Disconnect socket
      disconnectSocket();
    };
  }, []);

  // This component doesn't render anything
  return null;
};

export default SocketManager;
