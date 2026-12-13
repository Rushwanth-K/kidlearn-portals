// CreatorRegister.jsx — registration form for content creators.
// New creators wait for approval before they can log in and upload.

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerCreator } from '../api';

function CreatorRegister() {
  const [creatorName, setCreatorName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [waitingForApproval, setWaitingForApproval] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await registerCreator({
        creator_name: creatorName,
        name: name,
        email: email,
        password: password
      });

      if (response.data.status === 'pending') {
        // The account must be approved before the creator can log in
        setWaitingForApproval(true);
      } else {
        // Registration is open: go straight to login with the new account
        navigate('/creator/login');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (waitingForApproval) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Account created</h1>
          <p className="auth-subtitle">
            Thank you for registering. Your account must be approved before you can
            log in and upload videos. We will let you know when it is ready.
          </p>
          <p className="auth-footer">
            <Link to="/creator/login">Go to login</Link>
          </p>
          <p className="auth-footer">
            <Link to="/">← Back to home</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Creator Registration</h1>
        <p className="auth-subtitle">Create an account to start uploading</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Creator Name (public, must be unique)</label>
          <input
            type="text"
            value={creatorName}
            onChange={(e) => setCreatorName(e.target.value)}
            placeholder="e.g. SunnyKids Studio"
            required
          />

          <label>Your Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/creator/login">Log in here</Link>
        </p>
        <p className="auth-footer">
          <Link to="/">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}

export default CreatorRegister;