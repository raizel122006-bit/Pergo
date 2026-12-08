
import { Link, useNavigate } from 'react-router';
import { useState } from 'react';
import { registerUser } from '../services/authService';

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: ''
    });

    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            const result = await registerUser(formData);
            localStorage.setItem('token', result.token);
            navigate('/dashboard');
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-container">
                <h1 className="auth-logo">
                    pergo<span>.</span>
                </h1>

                <h2 className="auth-title">Create your account</h2>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="auth-field">
                        <label htmlFor="fullName">Full name</label>
                        <input
                            id="fullName"
                            name="fullName"
                            type="text"
                            value={formData.fullName}
                            onChange={handleChange}
                            placeholder="Full name"
                            autoComplete="name"
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="email">Email address</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="At least 8 characters"
                            autoComplete="new-password"
                            minLength={8}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-button register-button"
                        disabled={loading}
                    >
                        {loading ? 'Creating account...' : 'Create account'}
                    </button>
                </form>

                {message && (
                    <p className="auth-message" role="alert">
                        {message}
                    </p>
                )}

                <p className="auth-switch">
                    Already have an account?
                    <Link to="/login">Sign in</Link>
                </p>

                <p className="auth-footer">
                    © 2026 Pergo. All rights reserved.
                </p>
            </div>
        </main>
    );
}

export default Register;
