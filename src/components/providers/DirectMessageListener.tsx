"use client";

import { useEffect } from "react";
import { createChatSocket } from "@/features/chat/lib/chat.socket";
import { useAuthStore } from "@/features/auth/store/auth.store";
import DirectMessageModal from "@/components/modals/DirectMessageModal";
import { useDmStore } from "@/features/chat/store/dm.store";

type ChatSocket = {
  activate: () => void;
  deactivate: () => void;
  subscribe: (
    destination: string,
    callback: (message: { body: string }) => void,
  ) => { unsubscribe: () => void };
  onConnect: (() => void) | null;
};

type ChatMessage = {
  id: string;
  senderId: string;
  username: string;
  firstName: string;
  lastName: string;
  avatar: string;
  content: string;
  messageType: string;
  createdAt: string;
};

export default function DirectMessageListener() {
  const currentUser = useAuthStore((s) => s.user);
  const { isOpen, recipient, openDm, setIsOpen } = useDmStore();

  const playNotificationSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {}
  };

  useEffect(() => {
    if (!currentUser) return;

    const socket = createChatSocket() as unknown as ChatSocket;
    let dmSub: { unsubscribe: () => void } | null = null;

    socket.onConnect = () => {
      dmSub = socket.subscribe(`/topic/user/${currentUser.id}/dm`, (msg) => {
        const data: ChatMessage = JSON.parse(msg.body);
        if (data.senderId !== currentUser.id && data.username !== currentUser.username) {
          playNotificationSound();
          openDm({
            id: data.senderId,
            username: data.username,
            firstName: data.firstName,
            lastName: data.lastName,
            avatar: data.avatar,
          });
        }
      });
    };

    socket.activate();

    return () => {
      dmSub?.unsubscribe();
      socket.deactivate();
    };
  }, [currentUser, openDm]);

  if (!recipient) return null;

  return (
    <DirectMessageModal
      open={isOpen}
      onOpenChange={setIsOpen}
      recipient={recipient}
    />
  );
}
