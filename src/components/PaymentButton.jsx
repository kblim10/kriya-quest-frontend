import React, { useState, useEffect } from 'react';
import { CreditCard, Loader, CheckCircle, XCircle, Clock } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://kriya-quest-backend-f2ef5ddc0cc7.herokuapp.com/api';

const PaymentButton = ({ orderId, amount, onSuccess, onError }) => {
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [snapToken, setSnapToken] = useState(null);
  const [redirectUrl, setRedirectUrl] = useState(null);

  useEffect(() => {
    // Check if order already has payment data
    checkExistingPayment();
  }, [orderId]);

  const checkExistingPayment = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/payments/status/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const { paymentStatus, snapToken, redirectUrl } = response.data.data;
        setPaymentStatus(paymentStatus);
        if (snapToken) setSnapToken(snapToken);
        if (redirectUrl) setRedirectUrl(redirectUrl);
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
    }
  };

  const handleCreatePayment = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/payments/create`,
        { orderId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        const { snapToken, redirectUrl } = response.data.data;
        setSnapToken(snapToken);
        setRedirectUrl(redirectUrl);
        setPaymentStatus('pending');

        // Open Midtrans Snap popup
        if (window.snap) {
          window.snap.pay(snapToken, {
            onSuccess: (result) => {
              console.log('Payment success:', result);
              setPaymentStatus('paid');
              if (onSuccess) onSuccess(result);
            },
            onPending: (result) => {
              console.log('Payment pending:', result);
              setPaymentStatus('pending');
            },
            onError: (result) => {
              console.error('Payment error:', result);
              setPaymentStatus('failed');
              if (onError) onError(result);
            },
            onClose: () => {
              console.log('Payment popup closed');
            }
          });
        } else {
          // Fallback: open in new tab
          window.open(redirectUrl, '_blank');
        }
      }
    } catch (error) {
      console.error('Error creating payment:', error);
      if (onError) onError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRetryPayment = () => {
    if (snapToken && window.snap) {
      window.snap.pay(snapToken);
    } else if (redirectUrl) {
      window.open(redirectUrl, '_blank');
    }
  };

  const getStatusDisplay = () => {
    switch (paymentStatus) {
      case 'paid':
        return (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle size={20} />
            <span className="font-medium">Payment Successful</span>
          </div>
        );
      case 'pending':
        return (
          <div className="flex items-center gap-2 text-yellow-600">
            <Clock size={20} />
            <span className="font-medium">Payment Pending</span>
          </div>
        );
      case 'failed':
        return (
          <div className="flex items-center gap-2 text-red-600">
            <XCircle size={20} />
            <span className="font-medium">Payment Failed</span>
          </div>
        );
      case 'expired':
        return (
          <div className="flex items-center gap-2 text-gray-600">
            <XCircle size={20} />
            <span className="font-medium">Payment Expired</span>
          </div>
        );
      default:
        return null;
    }
  };

  // Show different UI based on payment status
  if (paymentStatus === 'paid') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        {getStatusDisplay()}
        <p className="text-sm text-gray-600 mt-2">Your payment has been confirmed. Order is being processed.</p>
      </div>
    );
  }

  if (paymentStatus === 'pending') {
    return (
      <div className="space-y-3">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          {getStatusDisplay()}
          <p className="text-sm text-gray-600 mt-2">Waiting for payment confirmation...</p>
        </div>
        <button
          onClick={handleRetryPayment}
          className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-yellow-600 transition-colors flex items-center justify-center gap-2"
        >
          <CreditCard size={20} />
          Continue Payment
        </button>
      </div>
    );
  }

  if (paymentStatus === 'failed' || paymentStatus === 'expired') {
    return (
      <div className="space-y-3">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          {getStatusDisplay()}
          <p className="text-sm text-gray-600 mt-2">Please try again to complete your payment.</p>
        </div>
        <button
          onClick={handleCreatePayment}
          disabled={loading}
          className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-yellow-600 transition-colors flex items-center justify-center gap-2 disabled:bg-gray-400"
        >
          {loading ? (
            <>
              <Loader size={20} className="animate-spin" />
              Creating Payment...
            </>
          ) : (
            <>
              <CreditCard size={20} />
              Retry Payment
            </>
          )}
        </button>
      </div>
    );
  }

  // Default: Show Pay Now button
  return (
    <div className="space-y-3">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <CreditCard className="text-blue-600 mt-1" size={24} />
          <div>
            <h3 className="font-bold text-gray-900">Ready to Pay</h3>
            <p className="text-sm text-gray-600 mt-1">
              Total Amount: <span className="font-bold text-lg">Rp {amount?.toLocaleString('id-ID')}</span>
            </p>
            <p className="text-xs text-gray-500 mt-2">
              You will be redirected to Midtrans secure payment page. Choose your preferred payment method.
            </p>
          </div>
        </div>
      </div>

      <button
        onClick={handleCreatePayment}
        disabled={loading}
        className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-yellow-600 transition-colors flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader size={20} className="animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <CreditCard size={20} />
            Pay Now
          </>
        )}
      </button>

      <p className="text-xs text-center text-gray-500">
        Powered by <span className="font-semibold">Midtrans</span> - Secure Payment Gateway
      </p>
    </div>
  );
};

export default PaymentButton;
