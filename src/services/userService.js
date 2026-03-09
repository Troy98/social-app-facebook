import api from './api';

const normalize = (res) => {
  const outer = res.data;
  if (outer?.data !== undefined) {
    if (Array.isArray(outer.data)) {
      return { ...outer, list: outer.data };
    }
    return { ...outer, ...outer.data, meta: outer.meta };
  }
  return outer;
};

export const getBookmarks = async () => {
  const response = await api.get('/users/bookmarks');
  return normalize(response);
};

export const uploadPhoto = async (formData) => {
  const response = await api.put('/users/upload-photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return normalize(response);
};

export const uploadCoverPhoto = async (formData) => {
  const response = await api.put('/users/upload-cover', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return normalize(response);
};

export const getAllUsers = async () => {
  const response = await api.get('/users/suggestions', { params: { limit: 50 } });
  return normalize(response);
};

export const getFollowSuggestions = async (limit = 10) => {
  const response = await api.get('/users/suggestions', { params: { limit } });
  return normalize(response);
};

export const getLoggedUser = async () => {
  const response = await api.get('/users/profile-data');
  return normalize(response);
};

export const getUserById = async (userId) => {
  const response = await api.get(`/users/${userId}/profile`);
  return normalize(response);
};
