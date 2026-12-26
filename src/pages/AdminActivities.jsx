// AdminActivities.jsx — school admin: watch, approve or reject the activity videos teachers post.

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminEvents, setAdminEventStatus, deleteEvent } from '../api';
import { typeLabel, formatEventDate, formatDuration, formatTimestamp } from '../eventHelpers';

const FILTERS = [
  ['pending', 'Waiting'],
  ['approved', 'Approved'],
  ['rejected', 'Rejected']
];
const STATUS_TEXT = {
  pending: 'Waiting for approval',
  approved: 'Approved',
  rejected: 'Rejected'
};

function AdminActivities() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [reasons, setReasons] = useState({});

  // Only admins may be here
  useEffect(() => {
    const token = localStorage.getItem('teacherToken');
    const info = localStorage.getItem('teacherInfo');
    if (!token || !info) {
      navigate('/school/admin-login');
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
    if (admin) loadEvents();
  }, [admin]);

  // An expired login (401) sends the admin back to the admin login page
  const handleApiError = (err, fallback) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('teacherToken');
      localStorage.removeItem('teacherInfo');
      navigate('/school/admin-login');
      return;
    }
    setError(err.response?.data?.error || fallback);
  };

  const loadEvents = async () => {
    setLoading(true);
    try {
      const response = await getAdminEvents();
      setEvents(response.data);
    } catch (err) {
      handleApiError(err, 'Could not load the activities');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('teacherToken');
    localStorage.removeItem('teacherInfo');
    navigate('/');
  };

  const changeStatus = async (ev, status) => {
    setError('');
    setNotice('');

    if (status === 'rejected') {
      const sure = window.confirm(`Reject "${ev.title}"? Parents will not see it.`);
      if (!sure) return;
    }

    setBusyId(ev.id);
    try {
      await setAdminEventStatus(ev.id, status, status === 'rejected' ? reasons[ev.id] || '' : '');
      setNotice(status === 'approved' ? `"${ev.title}" is now visible to parents` : `"${ev.title}" was rejected`);
      await loadEvents();
    } catch (err) {
      handleApiError(err, 'Could not change this activity');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (ev) => {
    setError('');
    setNotice('');
    const confirmed = window.confirm(`Delete "${ev.title}"? The video is removed for good.`);
    if (!confirmed) return;

    setBusyId(ev.id);
    try {
      await deleteEvent(ev.id);
      setNotice(`"${ev.title}" was deleted`);
      await loadEvents();
    } catch (err) {
      handleApiError(err, 'Could not delete this activity');
    } finally {
      setBusyId(null);
    }
  };

  const countOf = (status) => events.filter((e) => e.status === status).length;
  const shown = events.filter((e) => e.status === filter);

  if (!admin) return null;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header admin-header">
        <div>
          <h1>Admin: {admin.name}</h1>
          <p>School ID: {admin.schoolId}</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-btn secondary" onClick={() => navigate('/school/activities')}>
            Post an activity
          </button>
          <button className="admin-btn secondary" onClick={() => navigate('/school/dashboard')}>
            Upload lessons
          </button>
          <button className="logout-btn" onClick={handleLogout}>Log Out</button>
        </div>
      </div>

      <div className="admin-tabs">
        <button className="admin-tab" onClick={() => navigate('/school/admin')}>
          Classes and teachers
        </button>
        <button className="admin-tab active">
          Activities
          {countOf('pending') > 0 && <span className="admin-badge">{countOf('pending')}</span>}
        </button>
      </div>

      <div className="act-filters">
        {FILTERS.map(([value, label]) => (
          <button
            key={value}
            className={`act-chip ${filter === value ? 'active' : ''}`}
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
          >
            {label} ({countOf(value)})
          </button>
        ))}
      </div>

      {error && <div className="auth-error">{error}</div>}
      {notice && <div className="auth-success">{notice}</div>}

      {loading ? (
        <p className="status-text"><span className="spinner" />Loading activities...</p>
      ) : shown.length === 0 ? (
        <p className="status-text">
          {filter === 'pending' ? 'Nothing is waiting for approval.' : `No ${STATUS_TEXT[filter].toLowerCase()} activities.`}
        </p>
      ) : (
        shown.map((ev) => {
          const busy = busyId === ev.id;
          const poster = ev.teacher_id === admin.id ? 'you' : ev.teacher_name || 'a teacher';
          return (
            <div className="act-card" key={ev.id}>
              <div className="act-video">
                <video src={ev.url} controls preload="metadata" />
              </div>
              <div className="act-body">
                <div className="act-title-row">
                  <span className="act-title">{ev.title}</span>
                  <span className={`act-badge ${ev.status}`}>{STATUS_TEXT[ev.status]}</span>
                </div>
                <p className="act-meta">
                  {typeLabel(ev.event_type)} · {formatEventDate(ev.event_date)} ·{' '}
                  {ev.standard_id ? `Class ${ev.standard_id}` : 'Whole school'} · {formatDuration(ev.duration)}
                </p>
                <p className="act-meta">Posted by {poster}</p>
                <p className="act-consent">
                  Parental consent confirmed
                  {ev.consent_confirmed_at ? ` on ${formatTimestamp(ev.consent_confirmed_at)}` : ''}
                </p>
                {ev.status === 'rejected' && ev.reject_reason && (
                  <p className="act-reason"><strong>Reason</strong> {ev.reject_reason}</p>
                )}

                <div className="act-actions">
                  {ev.status !== 'rejected' && (
                    <input
                      className="act-reason-input"
                      type="text"
                      value={reasons[ev.id] || ''}
                      onChange={(e) => setReasons((prev) => ({ ...prev, [ev.id]: e.target.value }))}
                      placeholder="Reason if rejecting"
                      maxLength={255}
                      aria-label={`Rejection reason for ${ev.title}`}
                    />
                  )}
                  {ev.status !== 'approved' && (
                    <button className="admin-btn success" onClick={() => changeStatus(ev, 'approved')} disabled={busy}>
                      Approve
                    </button>
                  )}
                  {ev.status !== 'rejected' && (
                    <button className="admin-btn danger" onClick={() => changeStatus(ev, 'rejected')} disabled={busy}>
                      Reject
                    </button>
                  )}
                  <button className="admin-btn secondary" onClick={() => handleDelete(ev)} disabled={busy}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default AdminActivities;