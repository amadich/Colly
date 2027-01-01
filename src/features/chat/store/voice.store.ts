import { create } from "zustand";

type VoiceStore = {
  isInVoice: boolean;
  isMuted: boolean;
  isDeafened: boolean;
  speakingUsers: Set<string>;
  joinVoice: () => void;
  leaveVoice: () => void;
  toggleMute: () => void;
  toggleDeafen: () => void;
  setSpeaking: (username: string, speaking: boolean) => void;
};

export const useVoiceStore = create<VoiceStore>((set) => ({
  isInVoice: false,
  isMuted: false,
  isDeafened: false,
  speakingUsers: new Set(),
  joinVoice: () => set({ isInVoice: true }),
  leaveVoice: () => set({ isInVoice: false, isMuted: false, isDeafened: false }),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
  toggleDeafen: () => set((state) => ({ isDeafened: !state.isDeafened })),
  setSpeaking: (username, speaking) =>
    set((state) => {
      const next = new Set(state.speakingUsers);
      if (speaking) next.add(username);
      else next.delete(username);
      return { speakingUsers: next };
    }),
}));
