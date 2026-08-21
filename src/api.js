// api.js — central place for all backend API calls
// Similar role to api_service.dart in your Flutter app

import axios from 'axios';

const BASE_URL = 'https://kidlearn-backend-syxy.onrender.com/api';

// Schools
export const registerSchool = (school_id) =>
  axios.post(`${BASE_URL}/schools/register`, { school_id });

// Teachers
export const registerTeacher = (data) =>
  axios.post(`${BASE_URL}/teachers/register`, data);

export const loginTeacher = (email, password) =>
  axios.post(`${BASE_URL}/teachers/login`, { email, password });

// Creators
export const registerCreator = (data) =>
  axios.post(`${BASE_URL}/creators/register`, data);

export const loginCreator = (email, password) =>
  axios.post(`${BASE_URL}/creators/login`, { email, password });
// My Uploads — Creator
export const getCreatorUploads = (creatorId) =>
  axios.get(`${BASE_URL}/videos/my-uploads/${creatorId}`);

export const deleteCreatorVideo = (creatorId, videoId) =>
  axios.delete(`${BASE_URL}/videos/my-uploads/${creatorId}/${videoId}`);

// My Uploads — Teacher
export const getTeacherUploads = (teacherId) =>
  axios.get(`${BASE_URL}/videos/teacher-uploads/${teacherId}`);

export const deleteTeacherVideo = (teacherId, videoId) =>
  axios.delete(`${BASE_URL}/videos/teacher-uploads/${teacherId}/${videoId}`);