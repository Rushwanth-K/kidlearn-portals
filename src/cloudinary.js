// cloudinary.js — handles direct video upload from the browser to Cloudinary
// This bypasses your Render backend entirely for the actual video file,
// avoiding Render's request size and timeout limits

import axios from 'axios';

const CLOUD_NAME = 'dh3whmccb';
const UPLOAD_PRESET = 'kidlearn_unsigned';

const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`;

// Uploads a video file directly to Cloudinary
// onProgress is optional — lets us show a progress bar during upload
export const uploadVideoToCloudinary = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);

  const response = await axios.post(CLOUDINARY_URL, formData, {
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    }
  });

  // response.data contains the uploaded video's info from Cloudinary
  // secure_url = the HTTPS video URL we'll save in MySQL
  // duration = video length in seconds, auto-detected by Cloudinary
  return {
    url: response.data.secure_url,
    duration: Math.round(response.data.duration)
  };
};