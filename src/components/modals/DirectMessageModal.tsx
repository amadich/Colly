"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Send, X, MessageCircle, Image as ImageIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createChatSocket } from "@/features/chat/lib/chat.socket";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { apiFetch } from "@/lib/api";
import { uploadFile } from "@/features/chat/lib/upload";

type DirectMessageModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipient: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    avatar: string;
  };
};

type PrivateMessage = {
  id: string;
  senderId: string;
  recipientId: string;
  username: string;
  firstName: string;
  lastName: string;
  avatar: string;
  content: string;
  messageType: string;
  mediaUrl?: string | null;
  createdAt: string;
};

type ChatSocket = {
  activate: () => void;
  deactivate: () => void;
  publish: (params: { destination: string; body: string }) => void;
  subscribe: (
    destination: string,
    callback: (message: { body: string }) => void,
  ) => { unsubscribe: () => void };
  onConnect: (() => void) | null;
};

export default function DirectMessageModal({
  open,
  onOpenChange,
  recipient,
}: DirectMessageModalProps) {
  const [messages, setMessages] = useState<PrivateMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const socketRef = useRef<ChatSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const currentUser = useAuthStore((s) => s.user);

  // Load history via REST API
  useEffect(() => {
    if (!open || !recipient?.id) return;

    const fetchHistory = async () => {
      try {
        const data = await apiFetch<PrivateMessage[]>(`/private-messages/${recipient.id}`);
        setMessages(data || []);
      } catch (err) {
        console.error("Failed to load private messages", err);
      }
    };

    fetchHistory();
  }, [open, recipient?.id]);

  // WebSocket subscription for real-time messages
  useEffect(() => {
    if (!open || !currentUser) return;

    const socket = createChatSocket() as unknown as ChatSocket;
    let dmSub: { unsubscribe: () => void } | null = null;

    socket.onConnect = () => {
      dmSub = socket.subscribe(`/topic/user/${currentUser.id}/dm`, (msg) => {
        const data: PrivateMessage = JSON.parse(msg.body);
        if (
          (data.senderId === recipient.id && data.recipientId === currentUser.id) ||
          (data.senderId === currentUser.id && data.recipientId === recipient.id)
        ) {
          setMessages((prev) => {
            if (prev.some((m) => m.id === data.id)) return prev;
            return [...prev, data];
          });
        }
      });
    };

    socket.activate();
    socketRef.current = socket;

    return () => {
      dmSub?.unsubscribe();
      socket.deactivate();
      socketRef.current = null;
    };
  }, [open, currentUser, recipient?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !recipient?.id || !currentUser) return;

    const content = inputValue.trim();
    setInputValue("");

    try {
      const newMsg = await apiFetch<PrivateMessage>("/private-messages", {
        method: "POST",
        body: {
          recipientId: recipient.id,
          content,
          messageType: "TEXT",
          mediaUrl: null,
        },
      });

      if (newMsg) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });
      }
    } catch (err) {
      console.error("Failed to send private message", err);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !recipient?.id || !currentUser) return;

    try {
      const uploaded = await uploadFile(file, "chat");
      const newMsg = await apiFetch<PrivateMessage>("/private-messages", {
        method: "POST",
        body: {
          recipientId: recipient.id,
          content: inputValue || "Shared an image",
          messageType: "IMAGE",
          mediaUrl: uploaded.url,
        },
      });

      if (newMsg) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });
      }
      setInputValue("");
    } catch (err) {
      console.error("Failed to upload image in DM", err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full border-4 border-black rounded-[28px] p-0 bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        {/* HEADER */}
        <DialogHeader className="bg-[#d9ffd6] border-b-4 border-black p-4 flex flex-row items-center justify-between space-y-0">
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-xl border-3 border-black bg-blue-300 overflow-hidden shrink-0">
              <Image
                src={recipient.avatar}
                alt={recipient.username}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <DialogTitle className="font-black text-base truncate">
                {recipient.firstName || recipient.username} {recipient.lastName}
              </DialogTitle>
              <DialogDescription className="text-xs font-bold text-gray-600">
                @{recipient.username} • Direct Message
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* CHAT MESSAGES BODY */}
        <div className="h-80 overflow-y-auto p-4 flex flex-col gap-3 bg-[#fdfdfd]">
          {messages.length === 0 && (
            <div className="m-auto text-center text-gray-400 font-bold text-xs uppercase border-2 border-dashed border-black rounded-xl p-6">
              Start your conversation with @{recipient.username} 💬
            </div>
          )}

          {messages.map((msg) => {
            const isMe = msg.senderId === currentUser?.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[80%] ${
                  isMe ? "self-end items-end" : "self-start"
                }`}
              >
                <div
                  className={`p-3 rounded-2xl border-3 border-black font-medium text-sm shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] ${
                    isMe ? "bg-[#5da9ff] text-black" : "bg-white text-black"
                  }`}
                >
                  {msg.messageType === "IMAGE" && msg.mediaUrl ? (
                    <div className="flex flex-col gap-2">
                      <div className="relative w-48 h-48 rounded-xl overflow-hidden border-2 border-black bg-black/5">
                        <Image
                          src={msg.mediaUrl}
                          alt="Shared image"
                          fill
                          className="object-cover"
                        />
                      </div>
                      {msg.content && msg.content !== "Shared an image" && (
                        <span>{msg.content}</span>
                      )}
                    </div>
                  ) : (
                    <span>{msg.content}</span>
                  )}
                </div>
                <span className="text-[10px] font-bold text-gray-400 mt-1 px-1">
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* INPUT FOOTER */}
        <form
          onSubmit={handleSend}
          className="p-3 border-t-4 border-black bg-white flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="h-11 w-11 rounded-xl border-3 border-black bg-neutral-100 hover:bg-yellow-200 flex items-center justify-center text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] shrink-0 cursor-pointer transition-colors"
            title="Upload Image"
          >
            <ImageIcon size={20} strokeWidth={2.5} />
          </button>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleImageUpload}
          />
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`Message @${recipient.username}...`}
            className="border-3 border-black rounded-xl font-bold text-sm h-11 focus-visible:ring-0 focus-visible:ring-offset-0 bg-[#f7f7f7]"
          />
          <Button
            type="submit"
            className="h-11 px-4 border-3 border-black rounded-xl bg-yellow-300 hover:bg-yellow-400 text-black font-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] shrink-0 cursor-pointer"
          >
            <Send size={18} strokeWidth={2.5} />
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
