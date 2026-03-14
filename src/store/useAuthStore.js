import { create } from 'zustand';

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,

  login: (email, role = 'Warehouse Staff') => {
    set({
      isAuthenticated: true,
      user: {
        name: 'Rajesh Patel',
        email,
        role,
        phone: '+91 98765 43210',
        department: 'Operations',
        joinedDate: 'Jun 2024',
      },
    });
  },

  logout: () => {
    set({ user: null, isAuthenticated: false });
  },

  updateProfile: (data) => {
    set((s) => ({ user: { ...s.user, ...data } }));
  },
}));

export default useAuthStore;
