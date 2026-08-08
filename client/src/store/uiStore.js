import { create } from 'zustand';

export const useUIStore = create((set) => ({
  isProfileDrawerOpen: false,
  isMasterMenuOpen: false,

  toggleProfileDrawer: () => set((state) => ({ isProfileDrawerOpen: !state.isProfileDrawerOpen })),
  closeProfileDrawer: () => set({ isProfileDrawerOpen: false }),

  toggleMasterMenu: () => set((state) => ({ isMasterMenuOpen: !state.isMasterMenuOpen })),
  closeMasterMenu: () => set({ isMasterMenuOpen: false })
}));
