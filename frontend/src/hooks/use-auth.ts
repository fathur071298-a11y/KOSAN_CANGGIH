import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';

export function useAuth() {
  const { user, token, isAuthenticated, login, logout, setUser } = useAuthStore();

  const loginUser = async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    const { user, accessToken, refreshToken } = response.data;
    login(user, accessToken, refreshToken);
    return response.data;
  };

  const registerUser = async (data: any) => {
    const response = await api.post('/auth/register', data);
    const { user, accessToken, refreshToken } = response.data;
    login(user, accessToken, refreshToken);
    return response.data;
  };

  const logoutUser = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    logout();
  };

  const getProfile = async () => {
    const response = await api.get('/auth/me');
    setUser(response.data);
    return response.data;
  };

  return {
    user,
    token,
    isAuthenticated,
    login: loginUser,
    register: registerUser,
    logout: logoutUser,
    getProfile,
  };
}
