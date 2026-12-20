// TeacherDashboard.jsx — lesson upload form (Class -> Level -> Subject -> Pre-learn/Post-learn) + list of the teacher's own uploads

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadVideoToCloudinary } from '../cloudinary';
import { getTeacherUploads, deleteTeacherVideo, getSchoolClasses } from '../api';
import axios from 'axios';

const BASE_URL = 'https://kidlearn-backend-syxy.onrender.com/api';

// Level -> subject dropdown options. Level is only used to choose which subjects to show;
// it is not saved in the database. Keep these spellings in sync with the backend's CANONICAL_SUBJECTS.
const LEVELS = [
  {
    id: 'primary',
    label: 'Pre-primary / Primary (LKG–5)',
    subjects: [
      'English', 'Tamil', 'Maths', 'EVS', 'Science', 'Social Science',
      'Rhymes and Stories', 'Art and Craft', 'Other'
    ]
  },
  {
    id: 'secondary',
    label: 'Middle / Secondary (6–10)',
    subjects: [
      'Tamil', 'English', 'Hindi', 'Maths', 'Science', 'Social Science',
      'Computer Science', 'Other'
    ]
  },
  {
    id: 'higher',
    label: 'Higher Secondary (11–12)',
    subjects: [
      'Tamil', 'English', 'Maths', 'Physics', 'Chemistry', 'Biology',
      'Computer Science', 'Accountancy', 'Commerce', 'Economics', 'Other'
    ]
  }
];

const STAGES = [
  { value: 'prelearn', label: 'Pre-learn', hint: 'Watch before class' },
  { value: 'postlearn', label: 'Post-learn', hint: 'Revise after class' }
];

const stageLabel = (value) =>
  value === 'postlearn' ? 'Post-learn' : 'Pre-learn';

function TeacherDashboard() {
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState(null);

  const [title, setTitle] = useState('');
  const [level, setLevel] = useState('');
  const [subject, setSubject] = useState('');
  const [otherSubject, setOtherSubject] = useState('');
  const [lessonStage, setLessonStage] = useState('');
  const [standardId, setStandardId] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  const [uploadProgress, setUploadProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const [classes, setClasses] = useState([]);
  const [loadingClasses, setLoadingClasses] = useState(true);

  const [myVideos, setMyVideos] = useState([]);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const currentLevel = LEVELS.find((l) => l.id === level);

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
      loadMyVideos();
    }
  }, [teacher]);

  // An expired or disabled login sends the teacher back to the login page.
  // Returns true when it handled the error.
  const handleAuthFailure = (err) => {
    const code = err.response?.status;
    if (code === 401 || code === 403) {
      localStorage.removeItem('teacherToken');
      localStorage.removeItem('teacherInfo');
      navigate('/school/login');
      return true;
    }
    return false;
  };

  const loadClasses = async () => {
    setLoadingClasses(true);
    try {
      const response = await getSchoolClasses();
      setClasses(response.data);
    } catch (err) {
      if (handleAuthFailure(err)) return;
      console.error('Failed to load classes', err);
    } finally {
      setLoadingClasses(false);
    }
  };

  const loadMyVideos = async () => {
    setLoadingVideos(true);
    try {
      const response = await getTeacherUploads(teacher.id);
      setMyVideos(response.data);
    } catch (err) {
      if (handleAuthFailure(err)) return;
      console.error('Failed to load uploads', err);
    } finally {
      setLoadingVideos(false);
    }
  };

  const handleDelete = async (videoId) => {
    const confirmed = window.confirm('Delete this video? This cannot be undone.');
    if (!confirmed) return;

    setDeletingId(videoId);
    try {
      await deleteTeacherVideo(teacher.id, videoId);
      setMyVideos((prev) => prev.filter((v) => v.id !== videoId));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete video');
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('teacherToken');
    localStorage.removeItem('teacherInfo');
    navigate('/');
  };

  // Changing the level clears the subject, so a subject from another level can't carry over
  const handleLevelChange = (e) => {
    setLevel(e.target.value);
    setSubject('');
    setOtherSubject('');
  };

  const handleSubjectChange = (e) => {
    setSubject(e.target.value);
    setOtherSubject('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');

    // Validate everything BEFORE uploading, so a rejected save never leaves an orphan video in Cloudinary
    if (!videoFile) {
      setError('Please select a video file');
      return;
    }

    if (!standardId) {
      setError('Please choose a class');
      return;
    }

    if (!level) {
      setError('Please choose a level');
      return;
    }

    if (!subject) {
      setError('Please choose a subject');
      return;
    }

    let finalSubject = subject;
    if (subject === 'Other') {
      finalSubject = otherSubject.trim().replace(/\s+/g, ' ');
      if (!finalSubject || finalSubject.toLowerCase() === 'other') {
        setError('Please type the subject name');
        return;
      }
      if (finalSubject.length > 50) {
        setError('Subject name is too long (maximum 50 characters)');
        return;
      }
    }

    if (!lessonStage) {
      setError('Please choose Pre-learn or Post-learn');
      return;
    }

    try {
      setStatus('uploading');
      setUploadProgress(0);
      const { url, duration, publicId } = await uploadVideoToCloudinary(videoFile, (percent) => {
        setUploadProgress(percent);
      });

      setStatus('saving');
      const token = localStorage.getItem('teacherToken');
      // The server takes the school and the teacher from the login token
      await axios.post(`${BASE_URL}/videos/teacher-upload`, {
        title,
        url,
        category: finalSubject,
        lesson_stage: lessonStage,
        standard_id: standardId,
        duration,
        public_id: publicId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setStatus('done');

      // Clear only the title and file. Class, level, subject and stage stay,
      // because teachers usually upload several videos in a row.
      setTitle('');
      setVideoFile(null);
      setFileInputKey((k) => k + 1);
      setUploadProgress(0);

      loadMyVideos();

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
        <button className="admin-tab active">Lessons</button>
        <button className="admin-tab" onClick={() => navigate('/school/activities')}>Activities</button>
      </div>

      <div className="upload-card">
        {error && <div className="auth-error">{error}</div>}
        {status === 'done' && <div className="auth-success">Video uploaded successfully!</div>}

        {!loadingClasses && classes.length === 0 ? (
          <div>
            <p className="status-text">
              Your school has no classes yet. The school admin must add classes before lessons can be uploaded.
            </p>
            {teacher.role === 'admin' && (
              <button type="button" className="admin-btn" onClick={() => navigate('/school/admin')}>
                Add classes
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label>Video Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <label>Class</label>
            <select
              value={standardId}
              onChange={(e) => setStandardId(e.target.value)}
              disabled={loadingClasses}
              required
            >
              <option value="">{loadingClasses ? 'Loading classes...' : 'Select class'}</option>
              {classes.map((c) => (
                <option key={c.id} value={c.standard_id}>
                  {c.class_name} ({c.standard_id})
                </option>
              ))}
            </select>

            <label>Level</label>
            <select value={level} onChange={handleLevelChange} required>
              <option value="">Select level</option>
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>{l.label}</option>
              ))}
            </select>

            <label>Subject</label>
            <select
              value={subject}
              onChange={handleSubjectChange}
              disabled={!level}
              required
            >
              <option value="">{level ? 'Select subject' : 'Choose a level first'}</option>
              {currentLevel && currentLevel.subjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            {subject === 'Other' && (
              <>
                <label>Type the subject</label>
                <input
                  type="text"
                  value={otherSubject}
                  onChange={(e) => setOtherSubject(e.target.value)}
                  placeholder="e.g. Moral Science"
                  maxLength={50}
                  required
                />
              </>
            )}

            <label>Lesson type</label>
            <div className="stage-options">
              {STAGES.map((s) => (
                <button
                  type="button"
                  key={s.value}
                  className={`stage-option ${lessonStage === s.value ? 'selected' : ''}`}
                  onClick={() => setLessonStage(s.value)}
                  aria-pressed={lessonStage === s.value}
                >
                  <strong>{s.label}</strong>
                  <span>{s.hint}</span>
                </button>
              ))}
            </div>

            <label>Video File</label>
            <input
              key={fileInputKey}
              type="file"
              accept="video/*"
              onChange={(e) => setVideoFile(e.target.files[0])}
              required
            />

            {status === 'uploading' && (
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${uploadProgress}%` }}></div>
                <span>{uploadProgress}% uploaded</span>
              </div>
            )}
            {status === 'saving' && <p className="status-text">Saving to KidLearn...</p>}

            <button type="submit" disabled={status === 'uploading' || status === 'saving'}>
              {status === 'uploading' ? 'Uploading...' : status === 'saving' ? 'Saving...' : 'Upload Video'}
            </button>
          </form>
        )}
      </div>

      {/* ── MY UPLOADS ── */}
      <div className="uploads-section">
        <h2>My Uploads</h2>

        {loadingVideos ? (
          <p className="status-text">Loading your videos...</p>
        ) : myVideos.length === 0 ? (
          <p className="status-text">You haven't uploaded any videos yet.</p>
        ) : (
          <div className="video-list">
            {myVideos.map((video) => (
              <div className="video-list-item" key={video.id}>
                <div>
                  <p className="video-list-title">{video.title}</p>
                  <p className="video-list-meta">
                    {video.category} · Class {video.standard_id} · {video.duration}s
                    {' '}
                    <span className={`stage-badge ${video.lesson_stage || 'prelearn'}`}>
                      {stageLabel(video.lesson_stage)}
                    </span>
                  </p>
                </div>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(video.id)}
                  disabled={deletingId === video.id}
                >
                  {deletingId === video.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TeacherDashboard;