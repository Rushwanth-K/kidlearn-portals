// CreatorDashboard.jsx — video upload form + list of the creator's own uploads

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadVideoToCloudinary } from '../cloudinary';
import { getCreatorUploads, deleteCreatorVideo } from '../api';
import axios from 'axios';

const BASE_URL = 'https://kidlearn-backend-syxy.onrender.com/api';

function CreatorDashboard() {
  const navigate = useNavigate();
  const [creator, setCreator] = useState(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [ageMin, setAgeMin] = useState(1);
  const [ageMax, setAgeMax] = useState(7);
  const [isShort, setIsShort] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  const [uploadProgress, setUploadProgress] = useState(0);
  const [status, setStatus] = useState(''); // '', 'uploading', 'saving', 'done'
  const [error, setError] = useState('');

  const [myVideos, setMyVideos] = useState([]);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // Check the creator is actually logged in; if not, send them back to login
  useEffect(() => {
    const token = localStorage.getItem('creatorToken');
    const info = localStorage.getItem('creatorInfo');
    if (!token || !info) {
      navigate('/creator/login');
      return;
    }
    setCreator(JSON.parse(info));
  }, [navigate]);

  // Load the creator's own uploads once we know who they are
  useEffect(() => {
    if (creator) {
      loadMyVideos();
    }
  }, [creator]);

  // An expired or disabled login sends the creator back to the login page.
  // Returns true when it handled the error.
  const handleAuthFailure = (err) => {
    const code = err.response?.status;
    if (code === 401 || code === 403) {
      localStorage.removeItem('creatorToken');
      localStorage.removeItem('creatorInfo');
      navigate('/creator/login');
      return true;
    }
    return false;
  };

  const loadMyVideos = async () => {
    setLoadingVideos(true);
    try {
      const response = await getCreatorUploads(creator.id);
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
      await deleteCreatorVideo(creator.id, videoId);
      // Remove it from the list immediately, no need to re-fetch everything
      setMyVideos((prev) => prev.filter((v) => v.id !== videoId));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete video');
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('creatorToken');
    localStorage.removeItem('creatorInfo');
    navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');

    if (!videoFile) {
      setError('Please select a video file');
      return;
    }
    if (ageMin > ageMax) {
      setError('Minimum age cannot be above maximum age');
      return;
    }

    try {
      setStatus('uploading');
      setUploadProgress(0);
      const { url, duration, publicId } = await uploadVideoToCloudinary(videoFile, (percent) => {
        setUploadProgress(percent);
      });

      setStatus('saving');
      const token = localStorage.getItem('creatorToken');
      // The server takes the creator from the login token
      await axios.post(`${BASE_URL}/videos/creator-upload`, {
        title,
        url,
        category,
        age_min: ageMin,
        age_max: ageMax,
        duration,
        is_short: isShort ? 1 : 0,
        public_id: publicId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setStatus('done');
      setTitle('');
      setCategory('');
      setVideoFile(null);
      setFileInputKey((k) => k + 1);
      setUploadProgress(0);

      // Refresh the uploads list to show the new video immediately
      loadMyVideos();

    } catch (err) {
      setStatus('');
      if (handleAuthFailure(err)) return;
      setError(err.response?.data?.error || 'Upload failed. Please try again.');
    }
  };

  if (!creator) return null;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Welcome, {creator.creatorName}</h1>
          <p>Upload a video to KidLearn's library</p>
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
            placeholder="e.g. Science, Rhymes, Animals"
            required
          />

          <div className="form-row">
            <div>
              <label>Min Age</label>
              <input
                type="number"
                min="1"
                max="7"
                value={ageMin}
                onChange={(e) => setAgeMin(Number(e.target.value))}
                required
              />
            </div>
            <div>
              <label>Max Age</label>
              <input
                type="number"
                min="1"
                max="7"
                value={ageMax}
                onChange={(e) => setAgeMax(Number(e.target.value))}
                required
              />
            </div>
          </div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={isShort}
              onChange={(e) => setIsShort(e.target.checked)}
            />
            This is a Short (vertical, swipeable video)
          </label>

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
                    {video.category} · Ages {video.age_min}-{video.age_max} · {video.duration}s
                    {video.is_short ? ' · Short' : ''}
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

export default CreatorDashboard;