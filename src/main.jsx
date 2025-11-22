import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import NotificationProvider from './components/Notifications'
import { connectSocket, disconnectSocket } from './services/socket'

function Root() {
  useEffect(() => {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      try {
        const user = JSON.parse(userJson);
        connectSocket(user);
      } catch (err) {
        console.error('Failed to parse user for socket join', err);
      }
    }

    return () => {
      disconnectSocket();
    }
  }, []);

  return (
    <React.StrictMode>
      <BrowserRouter>
        <NotificationProvider>
          <App />
        </NotificationProvider>
      </BrowserRouter>
    </React.StrictMode>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />)
