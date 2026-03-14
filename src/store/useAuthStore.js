import { create } from 'zustand';

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,

  login: (email, role = 'Warehouse Staff') => {
    // Derive name from email: "rajesh.patel@example.com" → "Rajesh Patel"
    const localPart = email.split('@')[0];           // "rajesh.patel"
    const name = localPart
      .split(/[._-]/)                                // split on . _ -
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');                                    // "Rajesh Patel"

    set({
      isAuthenticated: true,
      user: {
        name,                                        // ← dynamic now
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