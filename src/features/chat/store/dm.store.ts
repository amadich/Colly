import { create } from "zustand";

type DmUser = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  avatar: string;
};

type DmStore = {
  isOpen: boolean;
  recipient: DmUser | null;
  openDm: (recipient: DmUser) => void;
  closeDm: () => void;
  setIsOpen: (open: boolean) => void;
};

export const useDmStore = create<DmStore>((set) => ({
  isOpen: false,
  recipient: null,
  openDm: (recipient) => set({ recipient, isOpen: true }),
  closeDm: () => set({ isOpen: false, recipient: null }),
  setIsOpen: (isOpen) => set({ isOpen }),
}));
