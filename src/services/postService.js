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

export const deletePost = async (postId) => {
  const response = await api.delete(`/posts/${postId}`);
  return normalize(response);
};

export const sharePost = async (postId, body) => {
  const payload = body ? { body } : {};
  const response = await api.post(`/posts/${postId}/share`, payload);
  return normalize(response);
};

export const getAllPosts = async (limit = 25, page = 1) => {
  const response = await api.get(`/posts?limit=${limit}&page=${page}`);
  return normalize(response);
};

export const toggleBookmark = async (postId) => {
  const response = await api.put(`/posts/${postId}/bookmark`);
  return normalize(response);
};

export const createPost = async (postData) => {
  const response = await api.post('/posts', postData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return normalize(response);
};

export const getSinglePost = async (postId) => {
  const response = await api.get(`/posts/${postId}`);
  return normalize(response);
};

export const getHomeFeed = async ({ only = 'following', limit = 10, page = 1 } = {}) => {
  const response = await api.get('/posts/feed', { params: { only, limit, page } });
  return normalize(response);
};

export const getUserPosts = async (userId) => {
  const response = await api.get(`/users/${userId}/posts`);
  return normalize(response);
};

export const updatePost = async (postId, postData) => {
  const response = await api.put(`/posts/${postId}`, postData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return normalize(response);
};

export const getPostLikes = async (postId, { page = 1, limit = 20 } = {}) => {
  const response = await api.get(`/posts/${postId}/likes`, { params: { page, limit } });
  return normalize(response);
};
