// TeacherLogin.jsx — login form for teachers and school admins, on two separate pages.
// /school/login is the TEACHER login: an admin account is turned away and sent to the admin login.
// /school/admin-login is the ADMIN login: a teacher account is turned away.

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginTeacher } from '../api';

function TeacherLogin({ adminOnly = false }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [adminHint, setAdminHint] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setAdminHint(false);
    setLoading(true);

    try {
      const response = await loginTeacher(email, password);
      const teacher = response.data.teacher;

      // The admin login is for admins only: a teacher account is not signed in here
      if (adminOnly && teacher.role !== 'admin') {
        setError('This is the school admin login. Teachers, please use Teacher login.');
        setPassword('');
        return;
      }

      // The teacher login is for teachers only: an admin account is not signed in here
      if (!adminOnly && teacher.role === 'admin') {
        setError('This is the teacher login. School admins must log in from the admin login page.');
        setAdminHint(true);
        setPassword('');
        return;
      }

      localStorage.setItem('teacherToken', response.data.token);
      localStorage.setItem('teacherInfo', JSON.stringify(teacher));

      // Admins go to the admin dashboard, teachers to the upload page
      if (teacher.role === 'admin') {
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
    <div className="auth-page split">
      <aside className="split-panel">
        <h2>Your school on KidLearn</h2>
        <p>
          {adminOnly
            ? 'Add classes, approve teachers and share school activities with parents.'
            : 'Upload lessons and share school activities with your students.'}
        </p>
      </aside>
      <div className="auth-card">
        <h1>{adminOnly ? 'School Admin Login' : 'Teacher Login'}</h1>
        <p className="auth-subtitle">
          {adminOnly
            ? 'Log in to manage your classes and teachers'
            : 'Log in to upload lessons for your school'}
        </p>

        {error && (
          <div className="auth-error">
            {error}
            {adminHint && (
              <>
                {' '}
                <Link to="/school/admin-login">Open admin login</Link>
              </>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        {adminOnly ? (
          <>
            <p className="auth-footer">
              New school? <Link to="/school/register">Register your school</Link>
            </p>
            <p className="auth-footer">
              Teacher? <Link to="/school/login">Teacher login</Link>
            </p>
          </>
        ) : (
          <>
            <p className="auth-footer">
              School admin? <Link to="/school/admin-login">Admin login</Link>
            </p>
            <p className="auth-footer">
              Don't have an account? <Link to="/school/register-teacher">Register here</Link>
            </p>
          </>
        )}
        <p className="auth-footer">
          <Link to="/">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}

export default TeacherLogin;