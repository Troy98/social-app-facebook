import api from './api';

export const signUp = async (userData) => {
  const response = await api.post('/users/signup', userData);
  return response.data;
};

export const signIn = async (credentials) => {
  const response = await api.post('/users/signin', credentials);
  return response.data;
};

export const getUserProfile = async () => {
  const response = await api.get('/users/profile');
  return response.data;
};

export const changePassword = async (passwords) => {
  const response = await api.patch('/users/change-password', passwords);
  return response.data;
};
