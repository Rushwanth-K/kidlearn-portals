// SchoolRegister.jsx — register a school and its admin account in one step.
// The school waits for the owner's approval. The admin can log in at once to set up classes.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { registerSchool } from '../api';

// Same lists as the server (routes/schools.js)
const STANDARDS = ['LKG', 'UKG', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const BOARDS = ['State Board', 'CBSE', 'ICSE', 'Other'];
const MEDIUMS = ['Tamil', 'English', 'Tamil and English', 'Other'];

const EMPTY = {
  schoolId: '',
  schoolName: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  phone: '',
  standardFrom: '',
  standardTo: '',
  board: '',
  medium: '',
  adminName: '',
  adminEmail: '',
  adminPassword: ''
};

// Trim and collapse extra spaces
function tidy(value) {
  return String(value).trim().replace(/\s+/g, ' ');
}

// Returns a message for the first problem found, or '' when everything looks fine
function validate(f) {
  if (!/^[A-Za-z0-9_]{3,50}$/.test(f.schoolId.trim())) {
    return 'School ID must be 3 to 50 characters: letters, numbers and underscores only';
  }
  if (tidy(f.schoolName).length < 2) return 'Please enter the school name';
  if (tidy(f.address).length < 5) return 'Please enter the school address';
  if (tidy(f.city).length < 2) return 'Please enter the city';
  if (f.pincode.trim() && !/^[1-9][0-9]{5}$/.test(f.pincode.trim())) {
    return 'PIN code must be 6 digits';
  }
  if (f.phone.replace(/\D/g, '').length < 10) {
    return 'Please enter a valid 10-digit mobile number';
  }
  if (!f.standardFrom || !f.standardTo) {
    return 'Please choose the lowest and highest standard';
  }
  if (STANDARDS.indexOf(f.standardFrom) > STANDARDS.indexOf(f.standardTo)) {
    return 'The lowest standard cannot be above the highest standard';
  }
  if (tidy(f.adminName).length < 2) return 'Please enter your name';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.adminEmail.trim())) {
    return 'Please enter a valid email';
  }
  if (f.adminPassword.length < 8) return 'Password must be at least 8 characters';
  return '';
}

function SchoolRegister() {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(null);

  const change = (key) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // The School ID box only accepts letters, numbers and underscores
  const changeSchoolId = (e) => {
    const value = e.target.value.replace(/[^A-Za-z0-9_]/g, '');
    setForm((prev) => ({ ...prev, schoolId: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const problem = validate(form);
    if (problem) {
      setError(problem);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLoading(true);
    try {
      const response = await registerSchool({
        school_id: form.schoolId.trim(),
        school_name: tidy(form.schoolName),
        address: tidy(form.address),
        city: tidy(form.city),
        state: tidy(form.state),
        pincode: form.pincode.trim(),
        contact_phone: form.phone.trim(),
        standard_from: form.standardFrom,
        standard_to: form.standardTo,
        board: form.board,
        medium: form.medium,
        admin_name: tidy(form.adminName),
        admin_email: form.adminEmail.trim(),
        admin_password: form.adminPassword
      });
      setDone({ schoolId: response.data.schoolId, schoolName: tidy(form.schoolName) });
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  // ── After registering: waiting for approval ──
  if (done) {
    return (
      <div className="reg-page">
        <div className="reg-card reg-done">
          <svg className="reg-check" width="56" height="56" viewBox="0 0 56 56" role="img" aria-label="Done">
            <circle cx="28" cy="28" r="28" fill="#0F7A5A" />
            <path d="M16 29l8 8 16-17" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h1 className="reg-title">School registered</h1>
          <p className="reg-sub">
            {done.schoolName} (School ID: <strong>{done.schoolId}</strong>) is waiting for approval.
          </p>
          <div className="reg-box">
            <strong>What happens next</strong>
            <br />
            We review every school. You cannot log in until your school is approved..
          </div>
          <div className="reg-box">
            <strong>After approval</strong>
            <br />
            Log in as admin to create classes, accept teachers and upload lessons. Lessons then appear for parents in the KidLearn app..
          </div>
          <Link to="/" className="reg-submit">Back to home</Link>
        </div>
      </div>
    );
  }

  // ── The registration form ──
  return (
    <div className="reg-page">
      <div className="reg-card">
        <h1 className="reg-title">Register your school</h1>
        <p className="reg-sub">
          You become the school admin. We review every school before its lessons go live for parents.
        </p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="reg-section">School details</div>
          <div className="reg-grid">
            <div>
              <label className="reg-label" htmlFor="sr-id">School ID</label>
              <input
                id="sr-id"
                className="reg-input"
                type="text"
                value={form.schoolId}
                onChange={changeSchoolId}
                placeholder="e.g. SUNRISE_2026"
                maxLength={50}
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                required
              />
              <div className="reg-hint">Letters, numbers, underscore. Saved in capitals.</div>
            </div>
            <div>
              <label className="reg-label" htmlFor="sr-name">School name</label>
              <input
                id="sr-name"
                className="reg-input"
                type="text"
                value={form.schoolName}
                onChange={change('schoolName')}
                placeholder="Full school name"
                maxLength={150}
                required
              />
            </div>
            <div className="reg-full">
              <label className="reg-label" htmlFor="sr-address">Address</label>
              <input
                id="sr-address"
                className="reg-input"
                type="text"
                value={form.address}
                onChange={change('address')}
                placeholder="Street and area"
                maxLength={255}
                required
              />
            </div>
            <div>
              <label className="reg-label" htmlFor="sr-city">City</label>
              <input
                id="sr-city"
                className="reg-input"
                type="text"
                value={form.city}
                onChange={change('city')}
                placeholder="Chennai"
                maxLength={80}
                required
              />
            </div>
            <div>
              <label className="reg-label" htmlFor="sr-state">State (optional)</label>
              <input
                id="sr-state"
                className="reg-input"
                type="text"
                value={form.state}
                onChange={change('state')}
                placeholder="Tamil Nadu"
                maxLength={80}
              />
            </div>
            <div>
              <label className="reg-label" htmlFor="sr-pin">PIN code (optional)</label>
              <input
                id="sr-pin"
                className="reg-input"
                type="text"
                inputMode="numeric"
                value={form.pincode}
                onChange={change('pincode')}
                placeholder="6 digits"
                maxLength={6}
              />
            </div>
            <div>
              <label className="reg-label" htmlFor="sr-phone">Contact mobile</label>
              <input
                id="sr-phone"
                className="reg-input"
                type="tel"
                value={form.phone}
                onChange={change('phone')}
                placeholder="10-digit number"
                maxLength={15}
                required
              />
            </div>
            <div>
              <label className="reg-label" htmlFor="sr-from">Lowest standard</label>
              <select
                id="sr-from"
                className="reg-input"
                value={form.standardFrom}
                onChange={change('standardFrom')}
                required
              >
                <option value="">Choose</option>
                {STANDARDS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="reg-label" htmlFor="sr-to">Highest standard</label>
              <select
                id="sr-to"
                className="reg-input"
                value={form.standardTo}
                onChange={change('standardTo')}
                required
              >
                <option value="">Choose</option>
                {STANDARDS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="reg-label" htmlFor="sr-board">Board (optional)</label>
              <select
                id="sr-board"
                className="reg-input"
                value={form.board}
                onChange={change('board')}
              >
                <option value="">Not specified</option>
                {BOARDS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="reg-label" htmlFor="sr-medium">Medium (optional)</label>
              <select
                id="sr-medium"
                className="reg-input"
                value={form.medium}
                onChange={change('medium')}
              >
                <option value="">Not specified</option>
                {MEDIUMS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="reg-section">School admin account</div>
          <div className="reg-grid">
            <div>
              <label className="reg-label" htmlFor="sr-admin">Your name</label>
              <input
                id="sr-admin"
                className="reg-input"
                type="text"
                value={form.adminName}
                onChange={change('adminName')}
                placeholder="Principal or coordinator"
                maxLength={100}
                required
              />
            </div>
            <div>
              <label className="reg-label" htmlFor="sr-email">Email</label>
              <input
                id="sr-email"
                className="reg-input"
                type="email"
                value={form.adminEmail}
                onChange={change('adminEmail')}
                placeholder="you@school.com"
                autoComplete="email"
                maxLength={255}
                required
              />
            </div>
            <div className="reg-full">
              <label className="reg-label" htmlFor="sr-pass">Password</label>
              <input
                id="sr-pass"
                className="reg-input"
                type="password"
                value={form.adminPassword}
                onChange={change('adminPassword')}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                maxLength={72}
                required
              />
            </div>
          </div>

          <button type="submit" className="reg-submit" disabled={loading}>
            {loading ? <><span className="spinner" />Registering...</> : 'Register school'}
          </button>
        </form>

        <p className="reg-links">
          Already registered? <Link to="/school/admin-login">School admin login</Link>
        </p>
        <p className="reg-links">
          Teacher? <Link to="/school/login">Teacher login</Link> or{' '}
          <Link to="/school/register-teacher">create a teacher account</Link>
        </p>
        <p className="reg-links">
          <Link to="/">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}

export default SchoolRegister;