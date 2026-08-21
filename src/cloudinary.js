// cloudinary.js — handles direct video upload from the browser to Cloudinary

import axios from 'axios';

const CLOUD_NAME = 'dh3whmccb';
const UPLOAD_PRESET = 'kidlearn_unsigned';

const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`;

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

  return {
    url: response.data.secure_url,
    duration: Math.round(response.data.duration),
    publicId: response.data.public_id   // NEW — needed later to delete this exact file
  };
};