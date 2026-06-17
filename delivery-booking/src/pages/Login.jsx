import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, User, AlertCircle, ArrowRight } from 'lucide-react';

// Utility to handle the API URL dynamically (Local vs Production)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Updated fetch URL
      const response = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (data.success) {
        // Store session data
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);
        
        // Route based on role
        if (data.role === 'admin') navigate('/admin');
        else navigate('/customer');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Server connection failed. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 selection:bg-orange-500/30 text-zinc-200">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="p-3 bg-orange-500/10 border border-orange-500/20 rounded-2xl">
            <KeyRound className="w-10 h-10 text-orange-500" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-black tracking-tight text-white">
          LogiTrack Auth
        </h2>
        <p className="mt-2 text-center text-sm text-zinc-400">
          Sign in as <strong className="text-orange-400">admin</strong> or <strong className="text-indigo-400">user</strong>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-zinc-900 py-8 px-4 shadow-2xl shadow-black sm:rounded-3xl sm:px-10 border border-zinc-800">
          <form className="space-y-6" onSubmit={handleLogin}>
            
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center space-x-3 text-red-400 text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-zinc-400">Username</label>
              <div className="mt-1 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-zinc-500" />
                </div>
                <input
                  type="text"
                  required
                  className="bg-zinc-950 border border-zinc-800 text-white focus:ring-orange-500 focus:border-orange-500 block w-full pl-10 sm:text-sm rounded-xl py-3 transition-colors"
                  placeholder="admin or user"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400">Password</label>
              <div className="mt-1 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <KeyRound className="h-5 w-5 text-zinc-500" />
                </div>
                <input
                  type="password"
                  required
                  className="bg-zinc-950 border border-zinc-800 text-white focus:ring-orange-500 focus:border-orange-500 block w-full pl-10 sm:text-sm rounded-xl py-3 transition-colors"
                  placeholder="admin123 or user123"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center space-x-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-zinc-950 bg-orange-500 hover:bg-orange-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 focus:ring-offset-zinc-900 transition-all active:scale-95 disabled:opacity-50"
            >
              <span>{isLoading ? 'Authenticating...' : 'Sign In'}</span>
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Interview Cheat Sheet Note */}
          <div className="mt-6 border-t border-zinc-800 pt-6 text-center">
             <p className="text-xs text-zinc-500 font-mono">
               Demo Credentials:<br/>
               Admin: admin / admin123<br/>
               User: user / user123
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}