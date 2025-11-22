import { useEffect } from 'react';
import { initializeSocket, disconnectSocket, onSocketEvent, offSocketEvent, NotificationEvents } from '../services/socket';
import { toast } from 'react-hot-toast';

const SocketManager = () => {
  useEffect(() => {
    // Initialize socket connection
    const socket = initializeSocket();

    // Order notifications
    onSocketEvent(NotificationEvents.ORDER_CREATED, (data) => {
      const title = data.title || 'New Order!';
      const message = data.message || '';
      toast.success(`${title}${message ? ' - ' + message : ''}`, {
        duration: 5000,
        icon: '🔔'
      });
      // Optionally refetch orders
      window.dispatchEvent(new CustomEvent('order-created', { detail: data }));
    });

    onSocketEvent(NotificationEvents.ORDER_CONFIRMED, (data) => {
      const title = data.title || 'Order Confirmed!';
      const message = data.message || '';
      toast.success(`${title}${message ? ' - ' + message : ''}`, {
        duration: 5000
      });
      window.dispatchEvent(new CustomEvent('order-confirmed', { detail: data }));
    });

    onSocketEvent(NotificationEvents.ORDER_UPDATED, (data) => {
      const title = data.title || 'Order Updated';
      const message = data.message || '';
      toast.info(`${title}${message ? ' - ' + message : ''}`, {
        duration: 4000
      });
      window.dispatchEvent(new CustomEvent('order-updated', { detail: data }));
    });

    onSocketEvent(NotificationEvents.ORDER_COMPLETED, (data) => {
      const title = data.title || 'Order Completed!';
      const message = data.message || '';
      toast.success(`${title}${message ? ' - ' + message : ''}`, {
        duration: 5000
      });
    });

    onSocketEvent(NotificationEvents.ORDER_CANCELLED, (data) => {
      const title = data.title || 'Order Cancelled';
      const message = data.message || '';
      toast.error(`${title}${message ? ' - ' + message : ''}`, {
        duration: 4000
      });
    });

    // Payment notifications
    onSocketEvent(NotificationEvents.PAYMENT_SUCCESS, (data) => {
      const title = data.title || 'Payment Successful!';
      const message = data.message || '';
      toast.success(`${title}${message ? ' - ' + message : ''}`, {
        duration: 6000,
        icon: '✅'
      });
      window.dispatchEvent(new CustomEvent('payment-success', { detail: data }));
    });

    onSocketEvent(NotificationEvents.PAYMENT_PENDING, (data) => {
      const title = data.title || 'Payment Pending';
      const message = data.message || '';
      toast.loading(`${title}${message ? ' - ' + message : ''}`, {
        duration: 4000
      });
    });

    onSocketEvent(NotificationEvents.PAYMENT_FAILED, (data) => {
      const title = data.title || 'Payment Failed';
      const message = data.message || '';
      toast.error(`${title}${message ? ' - ' + message : ''}`, {
        duration: 5000
      });
    });

    // Product notifications
    onSocketEvent(NotificationEvents.PRODUCT_APPROVED, (data) => {
      const title = data.title || 'Product Approved!';
      const message = data.message || '';
      toast.success(`${title}${message ? ' - ' + message : ''}`, {
        duration: 5000
      });
    });

    onSocketEvent(NotificationEvents.PRODUCT_REJECTED, (data) => {
      const title = data.title || 'Product Rejected';
      const message = data.message || '';
      toast.error(`${title}${message ? ' - ' + message : ''}`, {
        duration: 5000
      });
    });

    // Coin notifications
    onSocketEvent(NotificationEvents.COIN_EARNED, (data) => {
      const title = data.title || 'Coins Earned!';
      const message = data.message || '';
      toast.success(`${title}${message ? ' - ' + message : ''}`, {
        duration: 4000,
        icon: '💰'
      });
    });

    onSocketEvent(NotificationEvents.COIN_SPENT, (data) => {
      const title = data.title || 'Coins Spent';
      const message = data.message || '';
      toast(`${title}${message ? ' - ' + message : ''}`, {
        duration: 3000,
        icon: '💸'
      });
    });

    // Invite notifications
    onSocketEvent(NotificationEvents.INVITE_RECEIVED, (data) => {
      const title = data.title || 'Invite Received!';
      const message = data.message || '';
      toast.success(`${title}${message ? ' - ' + message : ''}`, {
        duration: 5000
      });
    });

    // Generic notifications
    onSocketEvent(NotificationEvents.NOTIFICATION, (data) => {
      const toastType = data.type || 'default';
      const toastFn = toast[toastType] || toast;
      const title = data.title || 'Notification';
      const message = data.message || '';
      toastFn(`${title}${message ? ' - ' + message : ''}`, {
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
