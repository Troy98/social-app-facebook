import api from './api';

export const toggleFollow = async (userId) => {
  const response = await api.put(`/users/${userId}/follow`);
  return response.data;
};
