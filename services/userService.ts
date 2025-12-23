import apiClient from './apiClient';

export const userService = {
  getUserById: async (id: string) => {
    const { data } = await apiClient.get(`/users/${id}`);
    return data;
  },

  updateDisplayName: async (id: string, display_name: string) => {
    const { data } = await apiClient.put(`/users/${id}`, { display_name });
    return data;
  },

  deleteAccount: async (id: string) => {
    const { data } = await apiClient.delete(`/users/${id}`);
    return data;
  },

  
};
