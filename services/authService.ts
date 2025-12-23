import apiClient from './apiClient';
import { LoginRequest, RegisterRequest, AuthResponse } from '@/types/auth';
import { userService } from './userService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const authService = {
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const res = await apiClient.post('/register', data);
    return res.data; 
  },

  async login(data: LoginRequest): Promise<AuthResponse> {
    const res = await apiClient.post('/login', data);
    return res.data; 
  },

  async logout(token: string): Promise<void> {
    await apiClient.post(
      '/logout',
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
  },

   async verifyOtp(userId: string, otp: string): Promise<{ message: string }> {
    const res = await apiClient.post(`/verify-otp?user_id=${userId}&otp=${otp}`);
    const user = await userService.getUserById(userId);
    AsyncStorage.setItem('user', JSON.stringify(user));
    return res.data; 
  },

  async resendOtp(userId: string): Promise<{ message: string }> {
    const res = await apiClient.post(`/resend-otp?user_id=${userId}`);
    return res.data;
  },
};
