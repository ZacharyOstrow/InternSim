import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import TicketPage from './pages/TicketPage';
import HowItWorks from './pages/HowItWorks';
import LoginPage from './pages/LoginPage';
import { api } from './services/api';

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('internsim_user') || 'null');
  } catch {
    return null;
  }
}

export default function App() {
  // Initialise from cache — no spinner on load
  const [user, setUser] = useState(readStoredUser);

  useEffect(() => {
    const token = localStorage.getItem('internsim_token');
    if (!token) return;
    // Silently validate token in background; log out only if it's rejected
    api.getMe()
      .then(({ user }) => {
        setUser(user);
        localStorage.setItem('internsim_user', JSON.stringify(user));
      })
      .catch(() => {
        localStorage.removeItem('internsim_token');
        localStorage.removeItem('internsim_user');
        setUser(null);
      });
  }, []);

  function handleLogin(user, token) {
    localStorage.setItem('internsim_token', token);
    localStorage.setItem('internsim_user', JSON.stringify(user));
    setUser(user);
  }

  function handleLogout() {
    localStorage.removeItem('internsim_token');
    localStorage.removeItem('internsim_user');
    setUser(null);
  }

  return (
    <BrowserRouter>
      <Navbar user={user} onLogout={handleLogout} />
      <main className="main-content">
        <Routes>
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : <LoginPage onLogin={handleLogin} />}
          />
          <Route
            path="/"
            element={user ? <Dashboard /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/ticket/:id"
            element={user ? <TicketPage /> : <Navigate to="/login" replace />}
          />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
