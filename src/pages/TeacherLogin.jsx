// TeacherLogin.jsx — login form for teachers and school admins

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginTeacher } from '../api';

function TeacherLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await loginTeacher(email, password);
      localStorage.setItem('teacherToken', response.data.token);
      localStorage.setItem('teacherInfo', JSON.stringify(response.data.teacher));

      // Admins go to the admin dashboard, teachers to the upload page
      if (response.data.teacher.role === 'admin') {
        navigate('/school/admin');
      } else {
        navigate('/school/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Teacher Login</h1>
        <p className="auth-subtitle">Log in to upload lessons for your school</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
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
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/school/register-teacher">Register here</Link>
        </p>
        <p className="auth-footer">
          <Link to="/">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}

export default TeacherLogin;