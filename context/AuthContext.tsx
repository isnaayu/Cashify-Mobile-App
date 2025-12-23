import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LoginRequest, RegisterRequest, User } from '@/types/auth';
import { authService } from '@/services/authService';
import { userService } from '@/services/userService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<User | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  (async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const storedUser = await AsyncStorage.getItem('user');

      if (storedToken) setToken(storedToken);

      if (storedUser && storedUser !== 'undefined') {
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.error('Error parsing stored user:', err);
      await AsyncStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  })();
}, []);


  const login = async (data: LoginRequest) => {
    const res = await authService.login(data);
    await AsyncStorage.setItem('token', res.token);
    await AsyncStorage.setItem('user', JSON.stringify(res.user));
    setToken(res.token);
    setUser(res.user);
  };

  const register = async (data: RegisterRequest): Promise<User | null> => {
  try {
    const res = await authService.register(data);
    await AsyncStorage.setItem('token', res.token);
    setToken(res.token);
    // const existUser = await userService.getUserById(res.user.id);
    await AsyncStorage.setItem('user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  } catch (error: any) {
    if (error?.response?.data?.data?.user_id) {
      return {
        id: error.response.data.data.user_id,
        is_email_verified: error.response.data.data.is_email_verified,
      } as unknown as User;
    }
    throw error;
  }
};


  const logout = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      await authService.logout(token);
    }
    await AsyncStorage.multiRemove(['token', 'user', 'activeWalletId']);
    setToken(null);
    setUser(null);
  } catch (err) {
    console.error('Logout failed:', err);
  }
};


  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
