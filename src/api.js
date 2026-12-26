// api.js — central place for all backend API calls
// Similar role to api_service.dart in your Flutter app

import axios from 'axios';

// If the server rejects a logged-in request (401), clear that login and reload.
// The page then finds no token and goes to its login screen.
const SESSIONS = [
  ['teacherToken', 'teacherInfo'],
  ['creatorToken', 'creatorInfo'],
  ['ownerToken', null]
];

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const sent = error.config?.headers?.Authorization;
    if (error.response?.status === 401 && sent) {
      for (const [tokenKey, infoKey] of SESSIONS) {
        const token = localStorage.getItem(tokenKey);
        if (token && sent === `Bearer ${token}`) {
          const isAdmin = tokenKey === 'teacherToken' &&
            localStorage.getItem('teacherInfo')?.includes('"role":"admin"');
          localStorage.removeItem(tokenKey);
          if (infoKey) localStorage.removeItem(infoKey);
          window.alert('Your session has expired. Please log in again.');
          if (isAdmin) window.location.replace('/school/admin-login');
          else window.location.reload();
        }
      }
    }
    return Promise.reject(error);
  }
);

const BASE_URL = 'https://kidlearn-backend-syxy.onrender.com/api';

// Sends the logged-in teacher's token (used by the admin, class and lesson upload routes)
const teacherAuth = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('teacherToken')}` }
});

// Sends the logged-in creator's token (used by the creator upload routes)
const creatorAuth = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('creatorToken')}` }
});

// Sends the owner's token (used by the owner panel routes)
const ownerAuth = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('ownerToken')}` }
});

// Schools — registers the school and its admin account in one step
export const registerSchool = (data) =>
  axios.post(`${BASE_URL}/schools/register`, data);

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

// Owner — login and approvals (used by the owner panel in Part 2)
export const loginOwner = (email, password) =>
  axios.post(`${BASE_URL}/owner/login`, { email, password });

export const getOwnerSummary = () =>
  axios.get(`${BASE_URL}/owner/summary`, ownerAuth());

export const getOwnerSchools = (status) =>
  axios.get(`${BASE_URL}/owner/schools`, { ...ownerAuth(), params: status ? { status } : {} });

export const setOwnerSchoolStatus = (id, status, reason) =>
  axios.put(`${BASE_URL}/owner/schools/${id}/status`, { status, reason }, ownerAuth());

export const getOwnerCreators = (status) =>
  axios.get(`${BASE_URL}/owner/creators`, { ...ownerAuth(), params: status ? { status } : {} });

export const setOwnerCreatorStatus = (id, status) =>
  axios.put(`${BASE_URL}/owner/creators/${id}/status`, { status }, ownerAuth());

// School activities (events) — teacher and admin token
export const postEvent = (data) =>
  axios.post(`${BASE_URL}/events`, data, teacherAuth());

export const getMyEvents = () =>
  axios.get(`${BASE_URL}/events/mine`, teacherAuth());

export const deleteEvent = (id) =>
  axios.delete(`${BASE_URL}/events/${id}`, teacherAuth());

export const getAdminEvents = (status) =>
  axios.get(`${BASE_URL}/events/admin`, { ...teacherAuth(), params: status ? { status } : {} });

export const setAdminEventStatus = (id, status, reason) =>
  axios.put(`${BASE_URL}/events/admin/${id}/status`, { status, reason }, teacherAuth());