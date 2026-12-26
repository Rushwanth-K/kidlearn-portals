// TeacherActivities.jsx — post school activity videos (Annual Day, Sports Day ...) and see their approval status.
// A teacher's post waits for the school admin. An admin's own post goes live at once.

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadVideoToCloudinary } from '../cloudinary';
import { getSchoolClasses, postEvent, getMyEvents, deleteEvent } from '../api';
import {
  EVENT_TYPES,
  CONSENT_TEXT,
  MAX_SECONDS,
  MAX_BYTES,
  typeLabel,
  formatEventDate,
  formatDuration,
  readVideoSeconds,
  todayText
} from '../eventHelpers';

const STATUS_TEXT = {
  pending: 'Waiting for approval',
  approved: 'Approved',
  rejected: 'Rejected'
};

function TeacherActivities() {
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState(null);
  const [classes, setClasses] = useState([]);
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [audience, setAudience] = useState(''); // '' means the whole school
  const [videoFile, setVideoFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [consent, setConsent] = useState(false);

  const [uploadProgress, setUploadProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('teacherToken');
    const info = localStorage.getItem('teacherInfo');
    if (!token || !info) {
      navigate('/school/login');
      return;
    }
    setTeacher(JSON.parse(info));
  }, [navigate]);

  useEffect(() => {
    if (teacher) {
      loadClasses();
      loadEvents();
    }
  }, [teacher]);

  // An expired or disabled login goes back to the right login page. Returns true when handled.
  const handleAuthFailure = (err) => {
    const code = err.response?.status;
    if (code === 401 || code === 403) {
      const wasAdmin = teacher?.role === 'admin';
      localStorage.removeItem('teacherToken');
      localStorage.removeItem('teacherInfo');
      navigate(wasAdmin ? '/school/admin-login' : '/school/login');
      return true;
    }
    return false;
  };

  const loadClasses = async () => {
    try {
      const response = await getSchoolClasses();
      setClasses(response.data);
    } catch (err) {
      if (handleAuthFailure(err)) return;
      console.error('Failed to load classes', err);
    }
  };

  const loadEvents = async () => {
    setLoadingEvents(true);
    try {
      const response = await getMyEvents();
      setEvents(response.data);
    } catch (err) {
      if (handleAuthFailure(err)) return;
      console.error('Failed to load activities', err);
    } finally {
      setLoadingEvents(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('teacherToken');
    localStorage.removeItem('teacherInfo');
    navigate('/');
  };

  const handleDelete = async (ev) => {
    const confirmed = window.confirm(`Delete "${ev.title}"? This cannot be undone.`);
    if (!confirmed) return;

    setDeletingId(ev.id);
    try {
      await deleteEvent(ev.id);
      setEvents((prev) => prev.filter((x) => x.id !== ev.id));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete the activity');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setStatus('');

    // Check everything BEFORE uploading, so a refused post never leaves a video in Cloudinary
    const cleanTitle = title.trim().replace(/\s+/g, ' ');
    if (cleanTitle.length < 2) {
      setError('Please enter a title');
      return;
    }
    if (!eventType) {
      setError('Please choose the type of activity');
      return;
    }
    if (!eventDate) {
      setError('Please choose the event date');
      return;
    }
    if (eventDate > todayText()) {
      setError('The event date cannot be in the future');
      return;
    }
    if (!videoFile) {
      setError('Please choose a video');
      return;
    }
    if (videoFile.size > MAX_BYTES) {
      setError('The video is larger than 100 MB. Please choose a smaller file.');
      return;
    }
    if (!consent) {
      setError('Please confirm that parents have given consent for this video');
      return;
    }

    const seconds = await readVideoSeconds(videoFile);
    if (seconds !== null && seconds > MAX_SECONDS) {
      setError('The video is longer than 5 minutes. Please trim it.');
      return;
    }

    try {
      setStatus('uploading');
      setUploadProgress(0);
      const { url, duration, publicId } = await uploadVideoToCloudinary(videoFile, (percent) => {
        setUploadProgress(percent);
      });

      setStatus('saving');
      const response = await postEvent({
        title: cleanTitle,
        event_type: eventType,
        event_date: eventDate,
        standard_id: audience,
        url,
        public_id: publicId,
        duration,
        consent_confirmed: true
      });

      setStatus('done');
      setNotice(response.data.message);

      // Clear the title, file and consent. Each post needs its own consent confirmation.
      setTitle('');
      setVideoFile(null);
      setFileInputKey((k) => k + 1);
      setConsent(false);
      setUploadProgress(0);

      loadEvents();
    } catch (err) {
      setStatus('');
      if (handleAuthFailure(err)) return;
      setError(err.response?.data?.error || 'Upload failed. Please try again.');
    }
  };

  if (!teacher) return null;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Welcome, {teacher.name}</h1>
          <p>{teacher.schoolId}</p>
        </div>
        <div className="admin-header-actions">
          {teacher.role === 'admin' && (
            <button className="admin-btn secondary" onClick={() => navigate('/school/admin')}>
              Admin dashboard
            </button>
          )}
          <button className="logout-btn" onClick={handleLogout}>Log Out</button>
        </div>
      </div>

      <div className="admin-tabs">
        <button className="admin-tab" onClick={() => navigate('/school/dashboard')}>Lessons</button>
        <button className="admin-tab active">Activities</button>
      </div>

      <div className="upload-card">
        <h2>Post an activity</h2>
        <p className="act-hint">
          {teacher.role === 'admin'
            ? 'As admin, your posts go live at once.'
            : 'Your school admin approves each activity before parents can see it.'}
        </p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="ev-title">Title</label>
          <input
            id="ev-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Annual Day: Dance"
            maxLength={150}
            required
          />

          <label htmlFor="ev-type">Type of activity</label>
          <select id="ev-type" value={eventType} onChange={(e) => setEventType(e.target.value)} required>
            <option value="">Select type</option>
            {EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>

          <label htmlFor="ev-date">Event date</label>
          <input
            id="ev-date"
            type="date"
            value={eventDate}
            max={todayText()}
            onChange={(e) => setEventDate(e.target.value)}
            required
          />

          <label htmlFor="ev-audience">Who can see it</label>
          <select id="ev-audience" value={audience} onChange={(e) => setAudience(e.target.value)}>
            <option value="">Whole school</option>
            {classes.map((c) => (
              <option key={c.id} value={c.standard_id}>
                {c.class_name} ({c.standard_id})
              </option>
            ))}
          </select>

          <label htmlFor="ev-file">Video (up to 5 minutes and 100 MB)</label>
          <input
            id="ev-file"
            key={fileInputKey}
            type="file"
            accept="video/*"
            onChange={(e) => setVideoFile(e.target.files[0])}
            required
          />

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            {CONSENT_TEXT}
          </label>

          {status === 'uploading' && (
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${uploadProgress}%` }}></div>
              <span>{uploadProgress}% uploaded</span>
            </div>
          )}
          {status === 'saving' && <p className="status-text"><span className="spinner" />Saving to KidLearn...</p>}

          {notice && <div className="auth-success" role="status">{notice}</div>}

          <button type="submit" disabled={status === 'uploading' || status === 'saving'}>
            {status === 'uploading' ? 'Uploading...' : status === 'saving' ? 'Saving...' : 'Post activity'}
          </button>
        </form>
      </div>

      {/* ── MY ACTIVITIES ── */}
      <div className="uploads-section">
        <h2>My activities</h2>

        {loadingEvents ? (
          <p className="status-text">Loading your activities...</p>
        ) : events.length === 0 ? (
          <p className="status-text">You haven't posted any activities yet.</p>
        ) : (
          <div className="video-list">
            {events.map((ev) => (
              <div className="video-list-item" key={ev.id}>
                <div>
                  <p className="video-list-title">
                    {ev.title}{' '}
                    <span className={`act-badge ${ev.status}`}>{STATUS_TEXT[ev.status]}</span>
                  </p>
                  <p className="video-list-meta">
                    {typeLabel(ev.event_type)} · {formatEventDate(ev.event_date)} ·{' '}
                    {ev.standard_id ? `Class ${ev.standard_id}` : 'Whole school'} · {formatDuration(ev.duration)}
                  </p>
                  {ev.status === 'rejected' && ev.reject_reason && (
                    <p className="act-reason"><strong>Reason</strong> {ev.reject_reason}</p>
                  )}
                </div>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(ev)}
                  disabled={deletingId === ev.id}
                >
                  {deletingId === ev.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TeacherActivities;