import api from './api';

export const toggleLike = async (postId) => {
  const response = await api.put(`/posts/${postId}/like`);
  return response.data;
};
