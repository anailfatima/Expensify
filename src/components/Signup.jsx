import React, { useState } from 'react';
import { supabase } from '../supabase';

const Signup = ({ onToggleLogin, addNotification }) => {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Basic Validation
        if (!fullName || !email || !password || !confirmPassword) {
            if (addNotification) addNotification('Please fill all fields', 'error');
            return;
        }

        if (password !== confirmPassword) {
            if (addNotification) addNotification('Passwords do not match', 'error');
            return;
        }

        if (!email.includes('@') || !email.includes('.')) {
            if (addNotification) addNotification('Please enter a valid email', 'error');
            return;
        }

        setLoading(true);

        try {
            // 1. Supabase Auth Signup
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
            });

            if (authError) throw authError;

            if (authData.user) {
                // Extract firstName for username field
                const firstName = fullName.trim().split(' ')[0];

                // 2. Create entry in public.users table
                const { error: profileError } = await supabase
                    .from('users')
                    .insert([
                        {
                            id: authData.user.id,
                            full_name: fullName,
                            email: email,
                            theme: 'light' // Default theme for new signups
                        }
                    ]);

                if (profileError) {
                    console.error('Profile creation error:', profileError);
                }

                if (addNotification) addNotification('Account created successfully! Please login.', 'success');

                // Ensure no automatic session is held (prevents glitchy dashboard flash)
                await supabase.auth.signOut();

                // Redirect to Login page mode
                onToggleLogin();
            }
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
                    <h1 className="text-xl font-bold">Create Account</h1>
                    <p className="text-gray-500 text-sm">Join Expenseify to track your spending</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label" htmlFor="fullName">Full Name</label>
                        <input
                            id="fullName"
                            type="text"
                            className="input-field"
                            placeholder="Alex Johnson"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                        />
                    </div>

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

                    <div className="input-group">
                        <label className="input-label" htmlFor="confirmPassword">Confirm Password</label>
                        <input
                            id="confirmPassword"
                            type="password"
                            className="input-field"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                        {loading ? 'Signing Up...' : 'Sign Up'}
                    </button>
                </form>

                <div className="mt-4 text-center text-sm text-gray-500">
                    <p>Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); onToggleLogin(); }} className="text-primary font-bold">Login</a></p>
                </div>
            </div>

            <style>{`
        .login-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
          padding: 2rem 1rem;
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
        .mb-4 { margin-bottom: 1rem; }
        
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
};

export default Signup;
