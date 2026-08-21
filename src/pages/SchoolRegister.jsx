// SchoolRegister.jsx — register a new school (must happen before a teacher signs up)

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerSchool } from '../api';

function SchoolRegister() {
  const [schoolId, setSchoolId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await registerSchool(schoolId);
      setSuccess(`School "${response.data.schoolId}" registered! You can now create a teacher account.`);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Register Your School</h1>
        <p className="auth-subtitle">Do this once before creating teacher accounts</p>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <label>School ID (must be unique)</label>
          <input
            type="text"
            value={schoolId}
            onChange={(e) => setSchoolId(e.target.value)}
            placeholder="e.g. SCHOOL_NAME_1998"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Register School'}
          </button>
        </form>

        <p className="auth-footer">
          Already registered your school? <Link to="/school/register-teacher">Create a teacher account</Link>
        </p>
        <p className="auth-footer">
          Already have a teacher account? <Link to="/school/login">Log in here</Link>
        </p>
        <p className="auth-footer">
          <Link to="/">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}

export default SchoolRegister;