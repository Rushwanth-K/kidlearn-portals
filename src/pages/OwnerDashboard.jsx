// OwnerDashboard.jsx — the platform owner's panel: approve or reject schools, activate or disable creators.
// Reached at /owner/dashboard after logging in at /owner. Not linked from any public page.

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getOwnerSchools,
  setOwnerSchoolStatus,
  getOwnerCreators,
  setOwnerCreatorStatus
} from '../api';

const SCHOOL_FILTERS = [['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected']];
const CREATOR_FILTERS = [['pending', 'Pending'], ['active', 'Active'], ['disabled', 'Disabled']];
const PILL_TEXT = {
  pending: 'Pending', approved: 'Approved', rejected: 'Rejected',
  active: 'Active', disabled: 'Disabled'
};
const NOT_PROVIDED = 'Not provided';

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function addressText(s) {
  const parts = [s.address, s.city, s.state].filter(Boolean).join(', ');
  if (!parts) return NOT_PROVIDED;
  return s.pincode ? `${parts} ${s.pincode}` : parts;
}

function standardsText(s) {
  if (!s.standard_from || !s.standard_to) return NOT_PROVIDED;
  return s.standard_from === s.standard_to ? s.standard_from : `${s.standard_from} to ${s.standard_to}`;
}

// True when any of the values contains the search text
function matches(text, values) {
  const q = text.trim().toLowerCase();
  return !q || values.some((v) => String(v || '').toLowerCase().includes(q));
}

function OwnerDashboard() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState('schools');
  const [schoolFilter, setSchoolFilter] = useState('pending');
  const [creatorFilter, setCreatorFilter] = useState('pending');
  const [search, setSearch] = useState('');

  const [schools, setSchools] = useState([]);
  const [creators, setCreators] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [reasons, setReasons] = useState({});

  // Only a logged-in owner may be here
  useEffect(() => {
    if (!localStorage.getItem('ownerToken')) {
      navigate('/owner');
      return;
    }
    setReady(true);
  }, [navigate]);

  useEffect(() => {
    if (ready) loadAll();
  }, [ready]);

  // An expired owner login (401) sends the owner back to the login page
  const handleApiError = (err, fallback) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ownerToken');
      navigate('/owner');
      return;
    }
    setError(err.response?.data?.error || fallback);
  };

  // Loads every school and creator, so the counts and search work at once
  const loadAll = async () => {
    try {
      const [s, c] = await Promise.all([getOwnerSchools(''), getOwnerCreators('')]);
      setSchools(s.data);
      setCreators(c.data);
    } catch (err) {
      handleApiError(err, 'Could not load the list');
    } finally {
      setLoading(false);
    }
  };

  const signOut = () => {
    localStorage.removeItem('ownerToken');
    navigate('/owner');
  };

  const changeSchool = async (s, status) => {
    setError('');
    setNotice('');
    const label = s.school_name || s.school_id;

    if (status === 'rejected' &&
        !window.confirm(`Reject ${label}? Its admin and teachers are blocked at once.`)) return;
    if (status === 'pending' &&
        !window.confirm(`Move ${label} to pending? Its admin and teachers are blocked until you approve it again.`)) return;

    setBusyId(`s${s.id}`);
    try {
      await setOwnerSchoolStatus(s.id, status, status === 'rejected' ? reasons[s.id] || '' : '');
      const word = status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : 'moved back to pending';
      await loadAll();
      setNotice(`${label}: ${word}`);
    } catch (err) {
      handleApiError(err, 'Could not change this school');
    } finally {
      setBusyId(null);
    }
  };

  const changeCreator = async (c, status) => {
    setError('');
    setNotice('');

    if (status === 'disabled' &&
        !window.confirm(`Disable ${c.creator_name}? They can no longer log in or upload.`)) return;

    setBusyId(`c${c.id}`);
    try {
      await setOwnerCreatorStatus(c.id, status);
      await loadAll();
      setNotice(`${c.creator_name}: ${status === 'active' ? 'activated' : 'disabled'}`);
    } catch (err) {
      handleApiError(err, 'Could not change this creator');
    } finally {
      setBusyId(null);
    }
  };

  if (!ready) return null;

  const isSchools = tab === 'schools';
  const all = isSchools ? schools : creators;
  const filters = isSchools ? SCHOOL_FILTERS : CREATOR_FILTERS;
  const activeFilter = isSchools ? schoolFilter : creatorFilter;
  const setFilter = isSchools ? setSchoolFilter : setCreatorFilter;
  const countOf = (status) => all.filter((x) => x.status === status).length;
  const pendingSchools = schools.filter((s) => s.status === 'pending').length;
  const pendingCreators = creators.filter((c) => c.status === 'pending').length;

  // While searching, look through every status
  const list = all.filter((x) =>
    search.trim()
      ? matches(search, isSchools
          ? [x.school_name, x.school_id, x.city]
          : [x.creator_name, x.name, x.email])
      : x.status === activeFilter
  );

  const openTab = (name) => {
    setTab(name);
    setSearch('');
    setError('');
    setNotice('');
  };

  return (
    <div className="own-page">
      <div className="own-header">
        <span className="own-header-title">KidLearn Owner</span>
        <button className="own-signout" onClick={signOut}>Sign out</button>
      </div>

      <div className="own-body">
        <div className="own-tabs">
          <button className={`own-tab ${isSchools ? 'active' : ''}`} onClick={() => openTab('schools')}>
            Schools
            {pendingSchools > 0 && <span className="own-badge">{pendingSchools}</span>}
          </button>
          <button className={`own-tab ${!isSchools ? 'active' : ''}`} onClick={() => openTab('creators')}>
            Creators
            {pendingCreators > 0 && <span className="own-badge">{pendingCreators}</span>}
          </button>
        </div>

        <div className="own-stats">
          {filters.map(([value, label]) => (
            <button
              key={value}
              className={`own-stat ${value} ${!search && activeFilter === value ? 'active' : ''}`}
              onClick={() => { setFilter(value); setSearch(''); }}
              aria-pressed={!search && activeFilter === value}
            >
              <strong>{loading ? '–' : countOf(value)}</strong>
              <span>{label}</span>
            </button>
          ))}
        </div>

        <input
          className="own-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={isSchools ? 'Search by school name, ID or city' : 'Search by creator name or email'}
          aria-label="Search"
        />

        {error && <div className="auth-error" role="alert">{error}</div>}
        {notice && <div className="auth-success" role="status">{notice}</div>}

        {loading ? (
          <p className="status-text"><span className="spinner" />Loading...</p>
        ) : list.length === 0 ? (
          <p className="status-text">
            {search.trim() ? 'Nothing matches your search.' : `No ${activeFilter} ${tab} right now.`}
          </p>
        ) : isSchools ? (
          list.map((s) => {
            const label = s.school_name || s.school_id;
            const busy = busyId === `s${s.id}`;
            return (
              <div className="own-card" key={s.id}>
                <div className="own-main">
                  <div className="own-title-row">
                    <span className="own-title">{label}</span>
                    <span className={`own-pill own-pill-${s.status}`}>{PILL_TEXT[s.status]}</span>
                  </div>
                  <p className="own-meta">
                    ID: {s.school_id}
                    {s.created_at ? ` · Registered ${formatDate(s.created_at)}` : ''}
                  </p>
                  <p className="own-details">
                    <strong>Address</strong> {addressText(s)}
                    <br />
                    <strong>Standards</strong> {standardsText(s)} · <strong>Board</strong> {s.board || NOT_PROVIDED} ·{' '}
                    <strong>Medium</strong> {s.medium || NOT_PROVIDED}
                    <br />
                    <strong>Admin</strong> {s.admin_name ? `${s.admin_name}, ${s.admin_email}` : NOT_PROVIDED} ·{' '}
                    <strong>Phone</strong> {s.contact_phone || NOT_PROVIDED}
                  </p>
                  <div className="own-contact">
                    {s.contact_phone && <a href={`tel:${s.contact_phone}`}>Call school</a>}
                    {s.admin_email && <a href={`mailto:${s.admin_email}`}>Email admin</a>}
                  </div>
                  {s.status === 'rejected' && s.reject_reason && (
                    <p className="own-details"><strong>Reason</strong> {s.reject_reason}</p>
                  )}
                </div>
                <div className="own-actions">
                  {s.status !== 'rejected' && (
                    <input
                      className="own-reason"
                      type="text"
                      value={reasons[s.id] || ''}
                      onChange={(e) => setReasons((prev) => ({ ...prev, [s.id]: e.target.value }))}
                      placeholder="Reason if rejecting"
                      maxLength={255}
                      aria-label={`Rejection reason for ${label}`}
                    />
                  )}
                  <div className="own-btn-row">
                    {s.status !== 'approved' && (
                      <button className="own-btn own-btn-approve" onClick={() => changeSchool(s, 'approved')} disabled={busy}>
                        Approve
                      </button>
                    )}
                    {s.status !== 'rejected' && (
                      <button className="own-btn own-btn-reject" onClick={() => changeSchool(s, 'rejected')} disabled={busy}>
                        Reject
                      </button>
                    )}
                    {s.status !== 'pending' && (
                      <button className="own-btn own-btn-light" onClick={() => changeSchool(s, 'pending')} disabled={busy}>
                        Move to pending
                      </button>
                    )}
                  </div>
                  {busy && <p className="status-text"><span className="spinner" />Saving...</p>}
                </div>
              </div>
            );
          })
        ) : (
          list.map((c) => {
            const busy = busyId === `c${c.id}`;
            return (
              <div className="own-card" key={c.id}>
                <div className="own-main">
                  <div className="own-title-row">
                    <span className="own-title">{c.creator_name}</span>
                    <span className={`own-pill own-pill-${c.status}`}>{PILL_TEXT[c.status]}</span>
                  </div>
                  <p className="own-meta">{c.name} · {c.email}</p>
                  <p className="own-details">
                    {c.video_count} video{c.video_count === 1 ? '' : 's'} uploaded
                  </p>
                  <div className="own-contact">
                    <a href={`mailto:${c.email}`}>Email creator</a>
                  </div>
                </div>
                <div className="own-actions">
                  <div className="own-btn-row">
                    {c.status !== 'active' && (
                      <button className="own-btn own-btn-approve" onClick={() => changeCreator(c, 'active')} disabled={busy}>
                        Activate
                      </button>
                    )}
                    {c.status !== 'disabled' && (
                      <button className="own-btn own-btn-reject" onClick={() => changeCreator(c, 'disabled')} disabled={busy}>
                        Disable
                      </button>
                    )}
                  </div>
                  {busy && <p className="status-text"><span className="spinner" />Saving...</p>}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default OwnerDashboard;