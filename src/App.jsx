import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Orders from './pages/Orders';
import StoreProfile from './pages/StoreProfile';
import Login from './pages/Login';
import MyOrders from './pages/customer/MyOrders';
import OrderConfirm from './pages/customer/OrderConfirm';
import Profile from './pages/customer/Profile';
import FAQ from './pages/customer/FAQ';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // Redirect to appropriate dashboard based on role
    if (userRole === 'craftsman') {
      return <Navigate to="/craftsman/dashboard" replace />;
    } else {
      return <Navigate to="/customer/orders" replace />;
    }
  }
  
  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      {/* Craftsman Routes */}
      <Route path="/craftsman" element={
        <ProtectedRoute allowedRoles={['craftsman']}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="orders" element={<Orders />} />
        <Route path="profile" element={<StoreProfile />} />
      </Route>

      {/* Customer Routes */}
      <Route path="/customer" element={
        <ProtectedRoute allowedRoles={['customer']}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route path="orders" element={<MyOrders />} />
        <Route path="orders/:orderId/confirm" element={<OrderConfirm />} />
        <Route path="profile" element={<Profile />} />
        <Route path="faq" element={<FAQ />} />
      </Route>
      
      {/* Root redirect - check if logged in */}
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
