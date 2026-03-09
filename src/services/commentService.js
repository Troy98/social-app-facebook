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

export const toggleCommentLike = async (postId, commentId) => {
  const response = await api.put(`/posts/${postId}/comments/${commentId}/like`);
  return normalize(response);
};

export const deleteComment = async (postId, commentId) => {
  const response = await api.delete(`/posts/${postId}/comments/${commentId}`);
  return normalize(response);
};

export const getPostComments = async (postId, { page = 1, limit = 10 } = {}) => {
  const response = await api.get(`/posts/${postId}/comments`, { params: { page, limit } });
  return normalize(response);
};

export const createComment = async (postId, formData) => {
  if (!(formData instanceof FormData)) {
    const fd = new FormData();
    if (formData.content) fd.append('content', formData.content);
    if (formData.image) fd.append('image', formData.image);
    formData = fd;
  }
  const response = await api.post(`/posts/${postId}/comments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return normalize(response);
};

export const getCommentReplies = async (postId, commentId, { page = 1, limit = 10 } = {}) => {
  const response = await api.get(`/posts/${postId}/comments/${commentId}/replies`, { params: { page, limit } });
  return normalize(response);
};

export const updateComment = async (postId, commentId, formData) => {
  if (!(formData instanceof FormData)) {
    const fd = new FormData();
    if (formData.content) fd.append('content', formData.content);
    if (formData.image) fd.append('image', formData.image);
    formData = fd;
  }
  const response = await api.put(`/posts/${postId}/comments/${commentId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return normalize(response);
};

export const createReply = async (postId, commentId, formData) => {
  if (!(formData instanceof FormData)) {
    const fd = new FormData();
    if (formData.content) fd.append('content', formData.content);
    if (formData.image) fd.append('image', formData.image);
    formData = fd;
  }
  const response = await api.post(`/posts/${postId}/comments/${commentId}/replies`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return normalize(response);
};
