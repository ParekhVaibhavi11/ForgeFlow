import { create } from 'zustand';

const storedToken = localStorage.getItem('flowmanufact_token');
const storedUser = localStorage.getItem('flowmanufact_user');

export const useAuthStore = create((set) => ({
  token: storedToken || null,
  user: storedUser ? JSON.parse(storedUser) : null,
  isAuthenticated: !!storedToken,

  setAuth: (user, token) => {
    localStorage.setItem('flowmanufact_token', token);
    localStorage.setItem('flowmanufact_user', JSON.stringify(user));
    set({ user, token, isAuthenticated: true });
  },

  updateUser: (updatedUser) => {
    localStorage.setItem('flowmanufact_user', JSON.stringify(updatedUser));
    set((state) => ({ user: { ...state.user, ...updatedUser } }));
  },

  logout: () => {
    localStorage.removeItem('flowmanufact_token');
    localStorage.removeItem('flowmanufact_user');
    set({ user: null, token: null, isAuthenticated: false });
  }
}));
