import apiClient from './apiClient';

export const invitationService = {
  sendInvitation: async (walletId: string, email: string) => {
    const res = await apiClient.post(`/wallets/${walletId}/invitations`, { email });
    return res.data;
  },
  getInvitations: async () => {
    const res = await apiClient.get('/invitations');
    return res.data;
  },
  acceptInvitation: async (id: string) => {
    const res = await apiClient.post(`/invitations/${id}/accept`);
    return res.data;
  },
  declineInvitation: async (id: string) => {
    const res = await apiClient.post(`/invitations/${id}/decline`);
    return res.data;
  },
};