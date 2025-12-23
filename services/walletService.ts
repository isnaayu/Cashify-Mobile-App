import apiClient from "./apiClient";

export const walletService = {
  async getWallets() {
    const res = await apiClient.get("/wallets");
    return res.data ?? res;
  },
  async createWallet(payload: { name: string; privacy: string }) {
    const res = await apiClient.post("/wallets", payload);
    return res.data ?? res;
  },
  async updateWallet(id: string, payload: { name: string; privacy: string }) {
    const res = await apiClient.put(`/wallets/${id}`, payload);
    return res.data ?? res;
  },
  async deleteWallet(id: string) {
    const res = await apiClient.delete(`/wallets/${id}`);
    return res.data ?? res;
  },
};