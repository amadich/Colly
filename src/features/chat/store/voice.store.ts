import { create } from "zustand";

type VoiceUser = {
  username: string;
  avatar: string;
};

type VoiceStore = {
  isInVoice: boolean;
  isMuted: boolean;
  isDeafened: boolean;
  speakingUsers: Set<string>;
  voiceUsers: Map<string, VoiceUser>;
  joinVoice: () => void;
  leaveVoice: () => void;
  toggleMute: () => void;
  toggleDeafen: () => void;
  setSpeaking: (username: string, speaking: boolean) => void;
  addVoiceUser: (user: VoiceUser) => void;
  removeVoiceUser: (username: string) => void;
  clearVoiceUsers: () => void;
};

export const useVoiceStore = create<VoiceStore>((set) => ({
  isInVoice: false,
  isMuted: false,
  isDeafened: false,
  speakingUsers: new Set(),
  voiceUsers: new Map(),
  joinVoice: () => set({ isInVoice: true }),
  leaveVoice: () =>
    set((state) => {
      state.speakingUsers.clear();
      return { isInVoice: false, isMuted: false, isDeafened: false, speakingUsers: new Set() };
    }),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
  toggleDeafen: () => set((state) => ({ isDeafened: !state.isDeafened })),
  setSpeaking: (username, speaking) =>
    set((state) => {
      const next = new Set(state.speakingUsers);
      if (speaking) next.add(username);
      else next.delete(username);
      return { speakingUsers: next };
    }),
  addVoiceUser: (user) =>
    set((state) => {
      const next = new Map(state.voiceUsers);
      next.set(user.username, user);
      return { voiceUsers: next };
    }),
  removeVoiceUser: (username) =>
    set((state) => {
      const next = new Map(state.voiceUsers);
      next.delete(username);
      state.speakingUsers.delete(username);
      return { voiceUsers: next, speakingUsers: new Set(state.speakingUsers) };
    }),
  clearVoiceUsers: () => set({ voiceUsers: new Map(), speakingUsers: new Set() }),
}));
