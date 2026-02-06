import React, { useState } from 'react';
import { supabase } from '../supabase';

const Login = ({ onToggleSignup, addNotification }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email || !password) {
            if (addNotification) addNotification('Please fill all fields', 'error');
            return;
        }

        setLoading(true);
        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;

            // Success is handled by onAuthStateChange in App.jsx
        } catch (error) {
            if (addNotification) addNotification(error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="card login-card">
                <div className="text-center mb-4">
                    <div className="logo-placeholder">
                        <span className="logo-icon">💸</span>
                    </div>
                    <h1 className="text-xl font-bold">Welcome Back</h1>
                    <p className="text-gray-500 text-sm">Sign in to manage your expenses</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label" htmlFor="email">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            className="input-field"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label" htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            className="input-field"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                        {loading ? 'Logging in...' : 'Sign In'}
                    </button>
                </form>

                <div className="mt-4 text-center text-sm text-gray-500">
                    <p>Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); onToggleSignup(); }} className="text-primary font-bold">Sign up</a></p>
                </div>
            </div>

            <style>{`
        .login-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
          padding: 1rem;
        }
        .login-card {
          width: 100%;
          max-width: 400px;
          animation: slideUp 0.5s ease-out;
        }
        .logo-placeholder {
          width: 48px;
          height: 48px;
          background-color: var(--primary);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1rem;
          box-shadow: 0 4px 6px -1px rgba(79, 70, 229, 0.3);
        }
        .logo-icon {
          font-size: 24px;
        }
        .text-primary {
          color: var(--primary);
        }
        .mt-4 { margin-top: 1rem; }
        .text-center { text-align: center; }
        
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
};

export default Login;
