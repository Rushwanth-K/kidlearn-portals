// AdminDashboard.jsx — school admin: manage classes and accept teachers

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getAdminClasses,
  createAdminClass,
  updateAdminClass,
  deleteAdminClass,
  getAdminTeachers,
  setTeacherStatus
} from '../api';

const ID_PATTERN = /^[A-Za-z0-9_]+$/;

// Empty is fine (optional). Otherwise a whole number from 1 to 500.
function checkExpected(text) {
  const t = String(text).trim();
  if (t === '') return { ok: true, value: '' };
  const n = Number(t);
  if (!Number.isInteger(n) || n < 1 || n > 500) return { ok: false };
  return { ok: true, value: n };
}

function AdminDashboard() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [tab, setTab] = useState('classes');

  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // New class form
  const [newId, setNewId] = useState('');
  const [newName, setNewName] = useState('');
  const [newExpected, setNewExpected] = useState('');
  const [creating, setCreating] = useState(false);

  // Editing one class
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editExpected, setEditExpected] = useState('');

  // Which row is waiting for the server
  const [busyId, setBusyId] = useState(null);

  // Only admins may be here
  useEffect(() => {
    const token = localStorage.getItem('teacherToken');
    const info = localStorage.getItem('teacherInfo');
    if (!token || !info) {
      navigate('/school/login');
      return;
    }
    const parsed = JSON.parse(info);
    if (parsed.role !== 'admin') {
      navigate('/school/dashboard');
      return;
    }
    setAdmin(parsed);
  }, [navigate]);

  useEffect(() => {
    if (admin) loadAll();
  }, [admin]);

  // An expired login (401) sends the user back to the login page
  const handleApiError = (err, fallback) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('teacherToken');
      localStorage.removeItem('teacherInfo');
      navigate('/school/login');
      return;
    }
    setError(err.response?.data?.error || fallback);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [c, t] = await Promise.all([getAdminClasses(), getAdminTeachers()]);
      setClasses(c.data);
      setTeachers(t.data);
    } catch (err) {
      handleApiError(err, 'Could not load your school data');
    } finally {
      setLoading(false);
    }
  };

  const refreshClasses = async () => {
    const c = await getAdminClasses();
    setClasses(c.data);
  };

  const refreshTeachers = async () => {
    const t = await getAdminTeachers();
    setTeachers(t.data);
  };

  const handleLogout = () => {
    localStorage.removeItem('teacherToken');
    localStorage.removeItem('teacherInfo');
    navigate('/');
  };

  // ── CLASSES ──
  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const id = newId.trim();
    const name = newName.trim();
    const expected = checkExpected(newExpected);

    if (!ID_PATTERN.test(id)) {
      setError('Class ID can only contain letters, numbers and underscores (e.g. SS1998_LKG_B)');
      return;
    }
    if (!name) {
      setError('Please enter a class name');
      return;
    }
    if (!expected.ok) {
      setError('Expected students must be a whole number from 1 to 500');
      return;
    }

    setCreating(true);
    try {
      await createAdminClass({
        standard_id: id,
        class_name: name,
        expected_students: expected.value
      });
      setNotice(`Class ${id.toUpperCase()} created`);
      setNewId('');
      setNewName('');
      setNewExpected('');
      await refreshClasses();
    } catch (err) {
      handleApiError(err, 'Could not create the class');
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (c) => {
    setError('');
    setNotice('');
    setEditingId(c.id);
    setEditName(c.class_name);
    setEditExpected(c.expected_students ? String(c.expected_students) : '');
  };

  const handleSaveEdit = async (c) => {
    setError('');
    setNotice('');

    const name = editName.trim();
    const expected = checkExpected(editExpected);
    if (!name) {
      setError('Please enter a class name');
      return;
    }
    if (!expected.ok) {
      setError('Expected students must be a whole number from 1 to 500');
      return;
    }

    setBusyId(c.id);
    try {
      await updateAdminClass(c.id, {
        class_name: name,
        expected_students: expected.value
      });
      setEditingId(null);
      setNotice('Class updated');
      await refreshClasses();
    } catch (err) {
      handleApiError(err, 'Could not update the class');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteClass = async (c) => {
    setError('');
    setNotice('');
    const confirmed = window.confirm(`Delete class ${c.standard_id}? This cannot be undone.`);
    if (!confirmed) return;

    setBusyId(c.id);
    try {
      await deleteAdminClass(c.id);
      setNotice(`Class ${c.standard_id} deleted`);
      await refreshClasses();
    } catch (err) {
      handleApiError(err, 'Could not delete the class');
    } finally {
      setBusyId(null);
    }
  };

  // ── TEACHERS ──
  const handleStatus = async (t, status) => {
    setError('');
    setNotice('');
    setBusyId(`t${t.id}`);
    try {
      await setTeacherStatus(t.id, status);
      setNotice(status === 'active' ? `${t.name} is now active` : `${t.name} was disabled`);
      await refreshTeachers();
    } catch (err) {
      handleApiError(err, 'Could not change this teacher');
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = teachers.filter((t) => t.status === 'pending').length;

  if (!admin) return null;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header admin-header">
        <div>
          <h1>Admin: {admin.name}</h1>
          <p>School ID: {admin.schoolId}</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-btn secondary" onClick={() => navigate('/school/dashboard')}>
            Upload lessons
          </button>
          <button className="logout-btn" onClick={handleLogout}>Log Out</button>
        </div>
      </div>

      <div className="admin-tabs">
        <button
          className={`admin-tab ${tab === 'classes' ? 'active' : ''}`}
          onClick={() => setTab('classes')}
        >
          Classes ({classes.length})
        </button>
        <button
          className={`admin-tab ${tab === 'teachers' ? 'active' : ''}`}
          onClick={() => setTab('teachers')}
        >
          Teachers{pendingCount > 0 && <span className="admin-badge">{pendingCount}</span>}
        </button>
        <button className="admin-tab" onClick={() => navigate('/school/admin/activities')}>
          Activities
        </button>
      </div>

      {error && <div className="auth-error">{error}</div>}
      {notice && <div className="auth-success">{notice}</div>}

      {loading ? (
        <p className="status-text"><span className="spinner" />Loading your school...</p>
      ) : tab === 'classes' ? (
        <>
          <div className="admin-card">
            <h2>Add a class</h2>
            <p className="admin-hint">
              Parents enter your School ID and the Class ID in the KidLearn app.
              Teachers pick the class from a list when they upload.
            </p>
            <form className="admin-form" onSubmit={handleCreate}>
              <div>
                <label>Class ID</label>
                <input
                  type="text"
                  value={newId}
                  onChange={(e) => setNewId(e.target.value)}
                  placeholder="e.g. SS1998_LKG_B"
                  maxLength={50}
                  required
                />
              </div>
              <div>
                <label>Class name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. LKG B"
                  maxLength={100}
                  required
                />
              </div>
              <div>
                <label>Expected students (optional)</label>
                <input
                  type="number"
                  value={newExpected}
                  onChange={(e) => setNewExpected(e.target.value)}
                  placeholder="e.g. 30"
                  min={1}
                  max={500}
                />
              </div>
              <button type="submit" className="admin-btn" disabled={creating}>
                {creating ? 'Adding...' : 'Add class'}
              </button>
            </form>
          </div>

          <div className="admin-card">
            <h2>Your classes</h2>
            {classes.length === 0 ? (
              <p className="status-text">No classes yet. Add your first class above.</p>
            ) : (
              classes.map((c) => (
                <div className="admin-row" key={c.id}>
                  {editingId === c.id ? (
                    <>
                      <div className="admin-row-main admin-edit">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          maxLength={100}
                          aria-label="Class name"
                        />
                        <input
                          type="number"
                          value={editExpected}
                          onChange={(e) => setEditExpected(e.target.value)}
                          placeholder="Students"
                          min={1}
                          max={500}
                          aria-label="Expected students"
                        />
                      </div>
                      <div className="admin-actions">
                        <button
                          className="admin-btn success"
                          onClick={() => handleSaveEdit(c)}
                          disabled={busyId === c.id}
                        >
                          Save
                        </button>
                        <button className="admin-btn secondary" onClick={() => setEditingId(null)}>
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="admin-row-main">
                        <p className="admin-row-title">{c.class_name}</p>
                        <p className="admin-row-meta">
                          Class ID: {c.standard_id} ·{' '}
                          {c.expected_students ? `${c.expected_students} students expected` : 'students not set'} ·{' '}
                          {c.lesson_count} lesson{c.lesson_count === 1 ? '' : 's'}
                        </p>
                      </div>
                      <div className="admin-actions">
                        <button className="admin-btn secondary" onClick={() => startEdit(c)}>
                          Edit
                        </button>
                        <button
                          className="admin-btn danger"
                          onClick={() => handleDeleteClass(c)}
                          disabled={busyId === c.id}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <div className="admin-card">
          <h2>Teachers</h2>
          <p className="admin-hint">
            New teachers must be accepted before they can log in and upload lessons.
          </p>
          {teachers.length === 0 ? (
            <p className="status-text">No teachers have registered yet.</p>
          ) : (
            teachers.map((t) => (
              <div className="admin-row" key={t.id}>
                <div className="admin-row-main">
                  <p className="admin-row-title">
                    {t.name}{' '}
                    <span className={`status-pill ${t.role === 'admin' ? 'admin' : t.status}`}>
                      {t.role === 'admin' ? 'Admin' : t.status === 'pending' ? 'Waiting' : t.status === 'active' ? 'Active' : 'Disabled'}
                    </span>
                  </p>
                  <p className="admin-row-meta">{t.email}</p>
                </div>
                {t.role !== 'admin' && (
                  <div className="admin-actions">
                    {t.status === 'active' ? (
                      <button
                        className="admin-btn danger"
                        onClick={() => handleStatus(t, 'disabled')}
                        disabled={busyId === `t${t.id}`}
                      >
                        Disable
                      </button>
                    ) : (
                      <button
                        className="admin-btn success"
                        onClick={() => handleStatus(t, 'active')}
                        disabled={busyId === `t${t.id}`}
                      >
                        {t.status === 'pending' ? 'Accept' : 'Enable'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;