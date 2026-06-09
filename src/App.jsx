import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import IdeaDetail from './pages/IdeaDetail';
import Leaderboard from './pages/Leaderboard';
import MyPublish from './pages/MyPublish';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import CommandPalette from './components/CommandPalette';
import { useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 relative overflow-hidden">
      {/* Ambient Aurora Glows */}
      <div className="absolute top-[10%] left-[-10%] w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[130px] pointer-events-none animate-float"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] bg-teal-500/8 rounded-full blur-[150px] pointer-events-none animate-float" style={{ animationDelay: '2s' }}></div>
      <div className="absolute top-[60%] left-[25%] w-[400px] h-[400px] bg-fuchsia-600/5 rounded-full blur-[120px] pointer-events-none"></div>

      <Toaster 
        position="top-center" 
        toastOptions={{
          style: {
            background: '#0f172a',
            color: '#f8fafc',
            border: '1px solid #1e293b',
            borderRadius: '1rem',
            padding: '12px 18px',
            fontSize: '14px',
            fontWeight: '500',
            fontFamily: 'Outfit, sans-serif'
          },
          success: {
            iconTheme: {
              primary: '#14b8a6',
              secondary: '#0f172a',
              color: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#f43f5e',
              secondary: '#0f172a',
            },
          },
        }} 
      />
      <CommandPalette />
      <Navbar />
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>} />
          <Route path="/idea/:id" element={<PrivateRoute><IdeaDetail /></PrivateRoute>} />
          <Route path="/leaderboard" element={<PrivateRoute><Leaderboard /></PrivateRoute>} />
          <Route path="/mypublish" element={<PrivateRoute><MyPublish /></PrivateRoute>} />
          <Route path="/analytics" element={<PrivateRoute><Analytics /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-slate-800/50 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-slate-500 text-xs font-medium">
            © 2026 <span className="text-slate-400">IdeaSprint</span> — Built with passion for innovation
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
