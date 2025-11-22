import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer'); // default customer

  const handleLogin = (e) => {
    e.preventDefault();
    // Dummy login logic
    if (email && password) {
      localStorage.setItem('token', 'dummy-token');
      localStorage.setItem('userRole', role);
      localStorage.setItem('userName', email.split('@')[0]);
      
      // Redirect based on role
      if (role === 'craftsman') {
        navigate('/craftsman/dashboard');
      } else {
        navigate('/customer/orders');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2">Kriya-Quest</h1>
          <p className="text-gray-500">Masuk ke Dashboard Perajin</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Login Sebagai</label>
            <div className="flex gap-4">
              <label className="flex items-center flex-1 p-3 border-2 rounded-lg cursor-pointer transition-all ${role === 'customer' ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'}">
                <input
                  type="radio"
                  name="role"
                  value="customer"
                  checked={role === 'customer'}
                  onChange={(e) => setRole(e.target.value)}
                  className="mr-2"
                />
                <span className="font-medium text-gray-700">Pembeli</span>
              </label>
              <label className="flex items-center flex-1 p-3 border-2 rounded-lg cursor-pointer transition-all ${role === 'craftsman' ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'}">
                <input
                  type="radio"
                  name="role"
                  value="craftsman"
                  checked={role === 'craftsman'}
                  onChange={(e) => setRole(e.target.value)}
                  className="mr-2"
                />
                <span className="font-medium text-gray-700">Perajin</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="nama@email.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-yellow-600 transition-colors shadow-md hover:shadow-lg"
          >
            Masuk sebagai {role === 'customer' ? 'Pembeli' : 'Perajin'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          Belum punya akun? <a href="#" className="text-primary font-medium hover:underline">Daftar sebagai Perajin</a>
        </div>
      </div>
    </div>
  );
};

export default Login;
