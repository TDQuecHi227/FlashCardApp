import { apiCall } from './api';

export const communityService = {
  getPosts: async () => {
    return await apiCall('/api/v1/posts', { method: 'GET' });
  },

  createPost: async (postData) => {
    return await apiCall('/api/v1/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  },

  toggleLikePost: async (postId) => {
    return await apiCall(`/api/v1/posts/${postId}/like`, {
      method: 'POST',
    });
  },

  getComments: async (postId) => {
    return await apiCall(`/api/v1/posts/${postId}/comments`, {
      method: 'GET',
    });
  },

  createComment: async (postId, commentData) => {
    return await apiCall(`/api/v1/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify(commentData),
    });
  },

  deletePost: async (postId) => {
    return await apiCall(`/api/v1/posts/${postId}`, {
      method: 'DELETE',
    });
  },
};
