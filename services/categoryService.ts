import apiClient from './apiClient';

export interface CategoryPayload {
  name: string;
  type: string;
  icon: string;
  color: string;
}

export const categoryService = {
  async getCategories() {
    const res = await apiClient.get('/categories');
    return res.data ?? res;
  },

  async addCategory(payload: CategoryPayload) {
    const res = await apiClient.post('/categories', payload);
    return res.data ?? res;
  },

  async updateCategory(id: string, payload: CategoryPayload) {
    const res = await apiClient.put(`/categories/${id}`, payload);
    return res.data ?? res;
  },

  async deleteCategory(id: string) {
    const res = await apiClient.delete(`/categories/${id}`);
    return res.data ?? res;
  },
};
