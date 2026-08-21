// TeacherDashboard.jsx — video upload form + list of the teacher's own uploads

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadVideoToCloudinary } from '../cloudinary';
import { getTeacherUploads, deleteTeacherVideo } from '../api';
import axios from 'axios';

const BASE_URL = 'https://kidlearn-backend-syxy.onrender.com/api';

function TeacherDashboard() {
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [standardId, setStandardId] = useState('');
  const [videoFile, setVideoFile] = useState(null);

  const [uploadProgress, setUploadProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const [myVideos, setMyVideos] = useState([]);
  const [loadingVideos, setLoadingVideos] = useState(true);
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
      loadMyVideos();
    }
  }, [teacher]);

  const loadMyVideos = async () => {
    setLoadingVideos(true);
    try {
      const response = await getTeacherUploads(teacher.id);
      setMyVideos(response.data);
    } catch (err) {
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

  const isValidStandardId = (value) => /^[A-Za-z0-9_]+$/.test(value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!videoFile) {
      setError('Please select a video file');
      return;
    }

    if (!isValidStandardId(standardId)) {
      setError('Class ID can only contain letters, numbers, and underscores (e.g. SS1998_LKG_B)');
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
      await axios.post(`${BASE_URL}/videos/teacher-upload`, {
        title,
        url,
        category,
        school_id: teacher.schoolId,
        standard_id: standardId,
        duration,
        teacher_id: teacher.id,
        public_id: publicId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setStatus('done');
      setTitle('');
      setCategory('');
      setStandardId('');
      setVideoFile(null);
      setUploadProgress(0);

      loadMyVideos();

    } catch (err) {
      setStatus('');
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
        <button className="logout-btn" onClick={handleLogout}>Log Out</button>
      </div>

      <div className="upload-card">
        {error && <div className="auth-error">{error}</div>}
        {status === 'done' && <div className="auth-success">Video uploaded successfully!</div>}

        <form onSubmit={handleSubmit}>
          <label>Video Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label>Category</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Maths, Science, Tamil"
            required
          />

          <label>Class ID</label>
          <input
            type="text"
            value={standardId}
            onChange={(e) => setStandardId(e.target.value)}
            placeholder="e.g. SS1998_LKG_B"
            required
          />

          <label>Video File</label>
          <input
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