// eventHelpers.js — shared lists and small helpers for School Activities

export const EVENT_TYPES = [
  { value: 'annual_day', label: 'Annual Day' },
  { value: 'sports_day', label: 'Sports Day' },
  { value: 'celebration', label: 'Celebration' },
  { value: 'competition', label: 'Competition' },
  { value: 'field_trip', label: 'Field Trip' },
  { value: 'other', label: 'Other' }
];

export const CONSENT_TEXT =
  "I confirm the parents or guardians of the children shown have agreed to this video being shared with this school's parents in the KidLearn app.";

export const MAX_SECONDS = 300;               // 5 minutes
export const MAX_BYTES = 100 * 1024 * 1024;   // 100 MB

export const typeLabel = (value) => {
  const found = EVENT_TYPES.find((t) => t.value === value);
  return found ? found.label : 'Other';
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// '2026-12-18' -> '18 Dec 2026' (no time zone maths, so the day never shifts)
export const formatEventDate = (text) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(text || '');
  if (!m) return '';
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
};

// 130 -> '2 min 10 s'
export const formatDuration = (seconds) => {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m > 0 ? `${m} min ${r} s` : `${r} s`;
};

// A saved time stamp -> '19 Dec 2026'
export const formatTimestamp = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

// Today as YYYY-MM-DD on this computer (used as the latest allowed event date)
export const todayText = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

// Reads the length of a chosen video file without uploading it. Gives null if the browser cannot read it.
export const readVideoSeconds = (file) =>
  new Promise((resolve) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(file);
    const done = (value) => {
      URL.revokeObjectURL(url);
      resolve(value);
    };
    video.preload = 'metadata';
    video.onloadedmetadata = () => done(Number.isFinite(video.duration) ? video.duration : null);
    video.onerror = () => done(null);
    video.src = url;
  });