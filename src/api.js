// api.js — central place for all backend API calls
// Similar role to api_service.dart in your Flutter app

import axios from 'axios';

const BASE_URL = 'https://kidlearn-backend-syxy.onrender.com/api';

// Sends the logged-in teacher's token (used by the admin, class and lesson upload routes)
const teacherAuth = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('teacherToken')}` }
});

// Sends the logged-in creator's token (used by the creator upload routes)
const creatorAuth = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('creatorToken')}` }
});

// Schools
export const registerSchool = (school_id) =>
  axios.post(`${BASE_URL}/schools/register`, { school_id });

// Teachers
export const registerTeacher = (data) =>
  axios.post(`${BASE_URL}/teachers/register`, data);

export const loginTeacher = (email, password) =>
  axios.post(`${BASE_URL}/teachers/login`, { email, password });

// Classes of the logged-in teacher's own school (for the upload dropdown)
export const getSchoolClasses = () =>
  axios.get(`${BASE_URL}/teachers/classes`, teacherAuth());

// Creators
export const registerCreator = (data) =>
  axios.post(`${BASE_URL}/creators/register`, data);

export const loginCreator = (email, password) =>
  axios.post(`${BASE_URL}/creators/login`, { email, password });

// My Uploads — Creator (needs the creator login token)
export const getCreatorUploads = (creatorId) =>
  axios.get(`${BASE_URL}/videos/my-uploads/${creatorId}`, creatorAuth());

export const deleteCreatorVideo = (creatorId, videoId) =>
  axios.delete(`${BASE_URL}/videos/my-uploads/${creatorId}/${videoId}`, creatorAuth());

// My Uploads — Teacher (needs the teacher login token)
export const getTeacherUploads = (teacherId) =>
  axios.get(`${BASE_URL}/videos/teacher-uploads/${teacherId}`, teacherAuth());

export const deleteTeacherVideo = (teacherId, videoId) =>
  axios.delete(`${BASE_URL}/videos/teacher-uploads/${teacherId}/${videoId}`, teacherAuth());

// Admin — classes
export const getAdminClasses = () =>
  axios.get(`${BASE_URL}/admin/classes`, teacherAuth());

export const createAdminClass = (data) =>
  axios.post(`${BASE_URL}/admin/classes`, data, teacherAuth());

export const updateAdminClass = (id, data) =>
  axios.put(`${BASE_URL}/admin/classes/${id}`, data, teacherAuth());

export const deleteAdminClass = (id) =>
  axios.delete(`${BASE_URL}/admin/classes/${id}`, teacherAuth());

// Admin — teachers
export const getAdminTeachers = () =>
  axios.get(`${BASE_URL}/admin/teachers`, teacherAuth());

export const setTeacherStatus = (id, status) =>
  axios.put(`${BASE_URL}/admin/teachers/${id}/status`, { status }, teacherAuth());