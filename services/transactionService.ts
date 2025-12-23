import apiClient from './apiClient';

export interface TransactionRequest {
  wallet_id: string;
  type: 'Income' | 'Expense';
  category_id: string;
  amount: number;
  description: string;
  date: string; // ISO string
}

export interface Transaction {
  id: string;
  wallet_id: string;
  type: 'Income' | 'Expense';
  category_id: string;
  amount: string;
  description: string;
  date: string;
  proof_url: string | null;
  recorded_by: string;
  is_recurring: boolean;
  recurring_schedule_id: string | null;
  created_at: string;
  updated_at: string;
  wallet: any;
  category: any;
  recorder: any;
}

export const transactionService = {
  async getTransactions(walletId: string, from: string, to: string) {
    const res = await apiClient.get(`/transactions`, {
      params: { wallet_id: walletId, from, to },
    });
    return res.data ?? res;
  },

  async getAllTransactions(walletId: string) {
    const res = await apiClient.get(`/transactions`, {
      params: { wallet_id: walletId},
    });
    return res.data ?? res;
  },

  async addTransaction(payload: TransactionRequest) {
    const res = await apiClient.post(`/transactions`, payload);
    return res.data ?? res;
  },

  async updateTransaction(id: string, payload: TransactionRequest) {
    const res = await apiClient.put(`/transactions/${id}`, payload);
    return res.data ?? res;
  },

  async deleteTransaction(id: string) {
    const res = await apiClient.delete(`/transactions/${id}`);
    return res.data ?? res;
  },
};
