// TeacherRegister.jsx — teacher signs up under an already-registered school.
// The school admin must accept the account before the teacher can log in.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { registerTeacher } from '../api';

function TeacherRegister() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await registerTeacher({
        name: name,
        email: email,
        password: password,
        school_id: schoolId
      });
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Account created</h1>
          <p className="auth-subtitle">
            Your school admin must approve your account before you can log in.
            Please ask them to open the Teachers page and accept you.
          </p>
          <p className="auth-footer">
            <Link to="/school/login">Go to login</Link>
          </p>
          <p className="auth-footer">
            <Link to="/">← Back to home</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page split">
      <aside className="split-panel">
        <h2>Teach with KidLearn</h2>
        <p>Create your account, wait for your school admin to accept you, then share lessons with your classes.</p>
      </aside>
      <div className="auth-card">
        <h1>Teacher Registration</h1>
        <p className="auth-subtitle">Your school must already be registered</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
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
            minLength={8}
          />

          <label>School ID</label>
          <input
            type="text"
            value={schoolId}
            onChange={(e) => setSchoolId(e.target.value)}
            placeholder="e.g. MY_SCHOOL_1998"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="auth-footer">
          Haven't registered your school yet? <Link to="/school/register">Register school first</Link>
        </p>
        <p className="auth-footer">
          Already have an account? <Link to="/school/login">Log in here</Link>
        </p>
        <p className="auth-footer">
          <Link to="/">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}

export default TeacherRegister;