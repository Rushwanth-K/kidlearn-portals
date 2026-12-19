// OwnerLogin.jsx — login for the platform owner. Reached at /owner (not linked from any public page).

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginOwner } from '../api';

function OwnerLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await loginOwner(email.trim(), password);
      localStorage.setItem('ownerToken', response.data.token);
      navigate('/owner/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Owner login</h1>
        <p className="auth-subtitle">KidLearn owner panel</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="ow-email">Email</label>
          <input
            id="ow-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />

          <label htmlFor="ow-pass">Password</label>
          <input
            id="ow-pass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default OwnerLogin;