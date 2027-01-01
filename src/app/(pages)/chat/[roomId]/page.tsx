"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { v4 as uuid } from "uuid";
import {
  Maximize2,
  Minimize2,
  Square,
  Eye,
  Palette,
  Info,
  Volume2,
  VolumeX,
  Globe,
  Lock,
  Users,
} from "lucide-react";

import { createChatSocket } from "@/features/chat/lib/chat.socket";
import { BubbleMessage, ChatMessage } from "@/features/chat/types/chat.types";
import UserAvatar from "@/features/chat/components/UserAvatar";
import FrameContent from "@/features/chat/components/FrameContent";
import { ControlButton } from "@/features/chat/components/ChatBubble";
import OnlineUsers from "@/features/chat/components/OnlineUsers";
import VoiceChatBar from "@/features/chat/components/VoiceChatBar";
import ChatHistory from "@/features/chat/components/ChatHistory";
import RoomSwitcher from "@/features/chat/components/RoomSwitcher";
import { uploadFile } from "@/features/chat/lib/upload";
import { Send } from "@mynaui/icons-react";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type OnlineUser = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  avatar: string;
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

const POSITIONS = [
  "top-[12%] left-[5%] md:top-[18%] md:left-[12%]",
  "top-[12%] right-[5%] md:top-[18%] md:right-[12%]",
  "bottom-[28%] left-[5%] md:bottom-[25%] md:left-[12%]",
  "bottom-[28%] right-[5%] md:bottom-[25%] md:right-[12%]",
  "top-1/2 left-[2%] -translate-y-1/2 md:left-[8%]",
  "top-1/2 right-[2%] -translate-y-1/2 md:right-[8%]",
];

const QUICK_EMOJIS = ["😀", "🔥", "🚀", "❤️", "🎉", "👍", "💻", "✨", "😂", "💯", "🙌", "👀"];

export default function ChatRoomPage() {
  const params = useParams();
  const roomId = params.roomId as string;
  const socketRef = useRef<ChatSocket | null>(null);

  const currentUser = useAuthStore((s) => s.user);
  const fetchUser = useAuthStore((s) => s.fetchUser);

  useEffect(() => {
    if (!currentUser) {
      fetchUser();
    }
  }, [currentUser, fetchUser]);

  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeBubbles, setActiveBubbles] = useState<BubbleMessage[]>([]);
  const [frameContent, setFrameContent] = useState<ChatMessage | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [currentRoomInfo, setCurrentRoomInfo] = useState<any | null>(null);
  const [frameScale, setFrameScale] = useState<
    "normal" | "large" | "fullscreen"
  >("normal");

  // --- CONFIGURATION & NEW FEATURES STATE ---
  const [avatarAlpha, setAvatarAlpha] = useState<number>(100);
  const [chatBubbleColor, setChatBubbleColor] = useState<string>("white");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showRoomInfoMenu, setShowRoomInfoMenu] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioModalOpen, setAudioModalOpen] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioTitle, setAudioTitle] = useState("");

  const handleSendAudio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioUrl.trim() || !socketRef.current) return;

    const msgData = {
      id: uuid(),
      roomId,
      senderId: currentUser?.id || "",
      username: currentUser?.username || "You",
      firstName: currentUser?.firstName || "",
      lastName: currentUser?.lastName || "",
      avatar: currentUser?.avatar || "",
      content: audioTitle.trim() || "Shared Audio Track",
      messageType: "AUDIO" as const,
      mediaUrl: audioUrl.trim(),
      createdAt: new Date().toISOString(),
    };

    socketRef.current.publish({
      destination: "/app/chat.send",
      body: JSON.stringify({
        roomId,
        content: audioTitle.trim() || "Shared Audio Track",
        messageType: "AUDIO",
        mediaUrl: audioUrl.trim(),
      }),
    });

    setFrameContent(msgData);
    setAudioUrl("");
    setAudioTitle("");
    setAudioModalOpen(false);
  };

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const playNotificationSound = () => {
    if (!soundEnabled) return;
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
    } catch (e) {
      // AudioContext restricted
    }
  };

  const loadRooms = useCallback(async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rooms`,
        { credentials: "include" },
      );
      const text = await response.text();
      if (!text) return;
      const data = JSON.parse(text);
      setRooms(data);
      const active = data.find((r: any) => r.id === roomId);
      if (active) setCurrentRoomInfo(active);
    } catch (error) {
      console.error(error);
    }
  }, [roomId]);

  useEffect(() => {
    let isMounted = true;
    const fetchInitialRooms = async () => {
      if (isMounted) await loadRooms();
    };
    fetchInitialRooms();
    const interval = setInterval(() => loadRooms(), 5000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [loadRooms]);

  useEffect(() => {
    const socket = createChatSocket() as unknown as ChatSocket;
    let usersSubscription: { unsubscribe: () => void } | null = null;
    let historySubscription: { unsubscribe: () => void } | null = null;
    let messagesSubscription: { unsubscribe: () => void } | null = null;
    let deleteSubscription: { unsubscribe: () => void } | null = null;

    socket.onConnect = () => {
      usersSubscription = socket.subscribe(
        `/topic/room/${roomId}/users`,
        (message) => {
          const users: OnlineUser[] = JSON.parse(message.body);
          const uniqueUsers = Array.from(
            new Map(users.map((user) => [user.username, user])).values(),
          );
          setOnlineUsers(uniqueUsers);
          loadRooms();
        },
      );

      historySubscription = socket.subscribe(
        `/topic/room/${roomId}/history`,
        (message) => {
          const oldMessages: ChatMessage[] = JSON.parse(message.body);
          const uniqueMessages = Array.from(
            new Map(oldMessages.map((msg) => [msg.id, msg])).values(),
          );
          setMessages(uniqueMessages);

          const latestFrameMessage = [...uniqueMessages]
            .reverse()
            .find((msg) => msg.messageType !== "TEXT");

          if (latestFrameMessage) {
            setFrameContent(latestFrameMessage);
          }
        },
      );

      messagesSubscription = socket.subscribe(
        `/topic/room/${roomId}`,
        (message) => {
          const data: ChatMessage = JSON.parse(message.body);
          loadRooms();

          setMessages((prev) => {
            if (prev.some((msg) => msg.id === data.id)) return prev;
            return [...prev, data];
          });

          setOnlineUsers((prev) => {
            if (prev.some((u) => u.username === data.username)) return prev;
            return [
              ...prev,
              {
                id: data.senderId || data.id,
                username: data.username,
                firstName: "",
                lastName: "",
                avatar: data.avatar,
              },
            ];
          });

          const activeUser = useAuthStore.getState().user;
          if (!activeUser || (data.senderId !== activeUser.id && data.username !== activeUser.username)) {
            playNotificationSound();
          }
          if (data.messageType === "TEXT") {
            const bubble: BubbleMessage = { ...data, bubbleId: uuid() };
            setActiveBubbles((prev) => [...prev, bubble]);
            setTimeout(() => {
              setActiveBubbles((prev) =>
                prev.filter((b) => b.bubbleId !== bubble.bubbleId),
              );
            }, 4000);
          } else {
            setFrameContent(data);
          }
        },
      );

      deleteSubscription = socket.subscribe(
        `/topic/room/${roomId}/delete`,
        (message) => {
          const deletedMessageId = message.body;
          setMessages((prev) => prev.filter((msg) => msg.id !== deletedMessageId));
        },
      );

      socket.publish({
        destination: "/app/chat.join",
        body: JSON.stringify({ roomId }),
      });

      loadRooms();

      socket.publish({
        destination: "/app/chat.history",
        body: JSON.stringify({ roomId }),
      });
    };

    socket.activate();
    socketRef.current = socket;

    return () => {
      usersSubscription?.unsubscribe();
      historySubscription?.unsubscribe();
      messagesSubscription?.unsubscribe();
      deleteSubscription?.unsubscribe();
      socket.deactivate();
      socketRef.current = null;
      setMessages([]);
      setOnlineUsers([]);
      setActiveBubbles([]);
    };
  }, [roomId, loadRooms]);

  const handleDeleteMessage = async (messageId: string) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rooms/messages/${messageId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );
      if (!response.ok) {
        throw new Error("Failed to delete message");
      }
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = (textOverride?: string) => {
    const textToSend = textOverride !== undefined ? textOverride : inputValue;
    if (!textToSend.trim() || !socketRef.current) return;
    const url = extractUrl(textToSend);
    const cleanedMessage = textToSend.replace(url || "", "").trim();

    socketRef.current.publish({
      destination: "/app/chat.send",
      body: JSON.stringify({
        roomId,
        content: cleanedMessage || textToSend,
        messageType: url ? "LINK" : "TEXT",
        mediaUrl: url || null,
      }),
    });

    if (currentUser) {
      const bubble: BubbleMessage = {
        id: uuid(),
        senderId: currentUser.id,
        username: currentUser.username,
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        avatar: currentUser.avatar || "",
        content: cleanedMessage || textToSend,
        messageType: url ? "LINK" : "TEXT",
        mediaUrl: url ?? undefined,
        createdAt: new Date().toISOString(),
        bubbleId: uuid(),
      };
      setActiveBubbles((prev) => [...prev, bubble]);
      setTimeout(() => {
        setActiveBubbles((prev) =>
          prev.filter((b) => b.bubbleId !== bubble.bubbleId),
        );
      }, 4000);
    }

    if (textOverride === undefined) {
      setInputValue("");
    }
    setShowEmojiPicker(false);
  };

  const users = Array.from(
    new Map(
      messages.map((message) => [
        message.username,
        {
          id: message.senderId,
          username: message.username,
          firstName: message.firstName,
          lastName: message.lastName,
          avatar: message.avatar,
        },
      ]),
    ).values(),
  );

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !socketRef.current) return;

    try {
      const uploaded = await uploadFile(file, "chat");
      const messageContent = inputValue.trim() || "Shared an image";

      const msgData: ChatMessage = {
        id: uuid(),
        roomId,
        senderId: currentUser?.id || "",
        username: currentUser?.username || "You",
        firstName: currentUser?.firstName || "",
        lastName: currentUser?.lastName || "",
        avatar: currentUser?.avatar || "",
        content: messageContent,
        messageType: "IMAGE",
        mediaUrl: uploaded.url,
        createdAt: new Date().toISOString(),
      };

      socketRef.current.publish({
        destination: "/app/chat.send",
        body: JSON.stringify({
          roomId,
          content: messageContent,
          messageType: "IMAGE",
          mediaUrl: uploaded.url,
        }),
      });

      setFrameContent(msgData);
      setInputValue("");
    } catch (error) {
      console.error("Image upload failed:", error);
    } finally {
      e.target.value = "";
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !socketRef.current) return;

    try {
      const uploaded = await uploadFile(file, "chat");

      const msgData: ChatMessage = {
        id: uuid(),
        roomId,
        senderId: currentUser?.id || "",
        username: currentUser?.username || "You",
        firstName: currentUser?.firstName || "",
        lastName: currentUser?.lastName || "",
        avatar: currentUser?.avatar || "",
        content: "Video shared",
        messageType: "VIDEO",
        mediaUrl: uploaded.url,
        createdAt: new Date().toISOString(),
      };

      socketRef.current.publish({
        destination: "/app/chat.send",
        body: JSON.stringify({
          roomId,
          content: "Video shared",
          messageType: "VIDEO",
          mediaUrl: uploaded.url,
        }),
      });

      setFrameContent(msgData);
    } catch (error) {
      console.error("Video upload failed:", error);
    } finally {
      e.target.value = "";
    }
  };

  const extractUrl = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const match = text.match(urlRegex);
    return match ? match[0] : null;
  };

  const getFrameClasses = () => {
    switch (frameScale) {
      case "fullscreen":
        return "fixed inset-0 w-screen h-screen top-0 left-0 translate-x-0 translate-y-0 rounded-0 border-0 z-40 bg-black shadow-none";
      case "large":
        return "absolute w-[90vw] h-[65vh] md:w-[75vw] md:h-[60vh] max-w-5xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[40px] border-4 z-30 bg-white shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]";
      case "normal":
      default:
        return "absolute w-[90vw] sm:w-[450px] h-[350px] sm:h-[400px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[40px] border-4 z-10 bg-white shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]";
    }
  };

  return (
    <>
      {frameScale !== "fullscreen" && (
        <div>
          <OnlineUsers users={onlineUsers} />
          <VoiceChatBar roomId={roomId} socketRef={socketRef} />

          {/* ROOM INFO MENU & AUDIO TOGGLE */}
          <div className="absolute top-6 left-80 z-40 hidden md:flex items-center gap-2">
            {currentRoomInfo && (
              <div className="relative">
                <button
                  onClick={() => setShowRoomInfoMenu(!showRoomInfoMenu)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border-3 border-black bg-yellow-300 font-black text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-yellow-400 transition-colors cursor-pointer"
                  title="Room Info Menu"
                >
                  <Info className="w-4 h-4 stroke-[2.5]" />
                  <span>Room Info</span>
                </button>

                <AnimatePresence>
                  {showRoomInfoMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full left-0 mt-3 w-80 bg-white border-4 border-black rounded-2xl p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] z-50 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between pb-2 border-b-2 border-dashed border-black">
                        <h3 className="font-black text-base uppercase italic truncate">
                          {currentRoomInfo.name}
                        </h3>
                        <span className="px-2 py-0.5 rounded-md border border-black bg-black text-white text-[10px] font-black uppercase">
                          {currentRoomInfo.isPrivate ? "Private" : "Public"}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-gray-600 line-clamp-3">
                        {currentRoomInfo.description || "No description provided."}
                      </p>

                      <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                        <div className="p-2 rounded-lg border-2 border-black bg-[#f7f7f7] flex items-center gap-2">
                          <Users className="w-3.5 h-3.5 text-black" />
                          <span className="font-bold">
                            {currentRoomInfo.users?.length || 0} / {currentRoomInfo.maxMembers}
                          </span>
                        </div>
                        <div className="p-2 rounded-lg border-2 border-black bg-[#f7f7f7] flex items-center gap-2">
                          {currentRoomInfo.isPrivate ? (
                            <Lock className="w-3.5 h-3.5 text-orange-500" />
                          ) : (
                            <Globe className="w-3.5 h-3.5 text-blue-500" />
                          )}
                          <span className="font-bold uppercase text-[10px]">
                            {currentRoomInfo.isPrivate ? "Secured" : "Open"}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`w-10 h-10 rounded-xl border-3 border-black flex items-center justify-center font-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-colors cursor-pointer ${
                soundEnabled ? "bg-[#4ade80]" : "bg-red-400"
              }`}
              title={soundEnabled ? "Sound Enabled" : "Sound Muted"}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-black stroke-[2.5]" />
              ) : (
                <VolumeX className="w-4 h-4 text-black stroke-[2.5]" />
              )}
            </button>
          </div>

          <ChatHistory
            messages={messages}
            currentFrame={(msg) =>
              msg.messageType !== "TEXT" && setFrameContent(msg)
            }
            currentUsername={currentUser?.username}
            onDeleteMessage={handleDeleteMessage}
            onResendMessage={(content) => sendMessage(content)}
          />
          <RoomSwitcher rooms={rooms} currentRoomId={roomId} />
        </div>
      )}

      <main className="relative h-[calc(100vh-80px)] overflow-hidden bg-[#f7f7f7]">
        {/* MOBILE RESPONSIVE ROOM INFO & AUDIO BAR */}
        <div className="absolute top-6 left-6 z-40 flex md:hidden items-center gap-2">
          {currentRoomInfo && (
            <div className="relative">
              <button
                onClick={() => setShowRoomInfoMenu(!showRoomInfoMenu)}
                className="w-10 h-10 rounded-xl border-3 border-black bg-yellow-300 flex items-center justify-center font-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                title="Room Info"
              >
                <Info className="w-4 h-4 text-black stroke-[2.5]" />
              </button>

              <AnimatePresence>
                {showRoomInfoMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full left-0 mt-2 w-72 bg-white border-4 border-black rounded-2xl p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] z-50 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b-2 border-dashed border-black">
                      <h3 className="font-black text-sm uppercase italic truncate">
                        {currentRoomInfo.name}
                      </h3>
                      <button
                        onClick={() => setShowRoomInfoMenu(false)}
                        className="text-xs font-black"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="text-xs font-bold text-gray-600 line-clamp-3">
                      {currentRoomInfo.description || "No description provided."}
                    </p>
                    <div className="flex items-center justify-between text-xs font-bold pt-1">
                      <span>Capacity: {currentRoomInfo.users?.length || 0}/{currentRoomInfo.maxMembers}</span>
                      <span className="uppercase">{currentRoomInfo.isPrivate ? "Private" : "Public"}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`w-10 h-10 rounded-xl border-3 border-black flex items-center justify-center font-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-colors cursor-pointer ${
              soundEnabled ? "bg-[#4ade80]" : "bg-red-400"
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-black" /> : <VolumeX className="w-4 h-4 text-black" />}
          </button>
        </div>

        <div
          className={`
            border-black
            flex
            items-center
            justify-center
            overflow-hidden
            transition-all
            duration-300
            ease-in-out
            ${getFrameClasses()}
          `}
        >
          {/* CONTROL OVERLAY PANEL */}
          <div className="absolute top-4 right-4 flex items-center gap-3 z-[60] bg-white border-2 border-black rounded-xl p-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex-wrap justify-end">
            <div className="flex items-center gap-1.5 px-2 border-r-2 border-neutral-200">
              <Palette size={15} className="text-neutral-700" />
              <div className="flex gap-1">
                {["white", "green", "yellow", "blue"].map((color) => (
                  <button
                    key={color}
                    onClick={() => setChatBubbleColor(color)}
                    className={`
                      w-4 h-4 rounded-full border border-black cursor-pointer transition-transform
                      ${color === "white" ? "bg-white" : color === "green" ? "bg-[#d9ffd6]" : color === "yellow" ? "bg-yellow-300" : "bg-[#5da9ff]"}
                      ${chatBubbleColor === color ? "scale-125 ring-2 ring-black ring-offset-1" : "hover:scale-110"}
                    `}
                    title={`Bubble Color: ${color}`}
                  />
                ))}
              </div>
            </div>

            {frameScale === "fullscreen" && (
              <div className="flex items-center gap-1.5 px-1 border-r-2 border-neutral-200 mr-1">
                <Eye size={16} className="text-neutral-600" />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={avatarAlpha}
                  onChange={(e) => setAvatarAlpha(Number(e.target.value))}
                  className="w-16 sm:w-24 h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-black"
                  title={`Avatar Visibility: ${avatarAlpha}%`}
                />
                <span className="text-xs font-mono font-bold w-7 text-right">
                  {avatarAlpha}%
                </span>
              </div>
            )}

            {frameScale !== "normal" && (
              <button
                onClick={() => setFrameScale("normal")}
                className="p-1 hover:bg-neutral-200 rounded-md transition-colors text-black cursor-pointer"
                title="Normal"
              >
                <Minimize2 size={18} />
              </button>
            )}
            {frameScale !== "large" && frameScale !== "fullscreen" && (
              <button
                onClick={() => setFrameScale("large")}
                className="p-1 hover:bg-neutral-200 rounded-md transition-colors text-black cursor-pointer"
                title="Large"
              >
                <Square size={18} />
              </button>
            )}
            {frameScale !== "fullscreen" && (
              <button
                onClick={() => setFrameScale("fullscreen")}
                className="p-1 hover:bg-neutral-200 rounded-md transition-colors text-black cursor-pointer"
                title="Fullscreen"
              >
                <Maximize2 size={18} />
              </button>
            )}
          </div>

          <FrameContent
            message={frameContent}
            isFullscreen={frameScale === "fullscreen"}
          />
        </div>

        {/* FLOATING USER AVATARS */}
        <AnimatePresence>
          {users.map((user, index) => (
            <UserAvatar
              key={`${user.username}-${index}`}
              id={user.id}
              username={user.username}
              firstName={user.firstName}
              lastName={user.lastName}
              avatar={user.avatar}
              style={POSITIONS[index % POSITIONS.length]}
              isFullscreenMode={frameScale === "fullscreen"}
              alpha={avatarAlpha}
              bubbleColor={chatBubbleColor}
              activeBubble={activeBubbles.find(
                (bubble) => bubble.username === user.username,
              )}
            />
          ))}
        </AnimatePresence>

        {/* INPUT PANEL CONTROLS */}
        <div
          className={`
            absolute
            bottom-8
            left-1/2
            -translate-x-1/2
            w-[92%]
            max-w-3xl
            flex
            flex-col
            items-center
            gap-4
            transition-all
            ${frameScale === "fullscreen" ? "z-[60] max-w-xl opacity-40 hover:opacity-100" : "z-20"}
          `}
        >
          {/* QUICK EMOJI PICKER POPOVER */}
          <AnimatePresence>
            {showEmojiPicker && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="bg-white border-3 border-black rounded-2xl p-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-wrap gap-2 max-w-sm z-50"
              >
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => {
                      setInputValue((prev) => prev + emoji);
                      setShowEmojiPicker(false);
                    }}
                    className="w-9 h-9 rounded-xl border-2 border-black bg-neutral-50 hover:bg-yellow-200 flex items-center justify-center text-lg transition-colors cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-2 sm:gap-3 flex-wrap justify-center">
            <ControlButton
              label="Upload Image"
              onClick={() => imageInputRef.current?.click()}
            />
            <ControlButton
              label="Share Video"
              onClick={() => videoInputRef.current?.click()}
            />
            <ControlButton
              label="Share Audio"
              onClick={() => setAudioModalOpen(true)}
            />
            <ControlButton
              label="Stickers / Emojis"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            />
          </div>

          {/* AUDIO URL MODAL */}
          <Dialog open={audioModalOpen} onOpenChange={setAudioModalOpen}>
            <DialogContent className="max-w-md w-full border-4 border-black rounded-[28px] p-6 bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <DialogHeader>
                <DialogTitle className="font-black text-xl flex items-center gap-2">
                  🎵 Share Audio Track
                </DialogTitle>
                <DialogDescription className="text-xs font-bold text-gray-600">
                  Enter a valid audio URL (.mp3, .wav, .ogg, etc.) for everyone in the room to hear.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSendAudio} className="flex flex-col gap-4 pt-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-black uppercase text-gray-700">Audio Title / Description</label>
                  <Input
                    value={audioTitle}
                    onChange={(e) => setAudioTitle(e.target.value)}
                    placeholder="e.g., Lofi Chill Beats 🎧"
                    className="border-3 border-black rounded-xl font-bold text-sm h-11 bg-[#f7f7f7]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-black uppercase text-gray-700">Audio Stream URL (.mp3 / .wav)</label>
                  <Input
                    value={audioUrl}
                    onChange={(e) => setAudioUrl(e.target.value)}
                    placeholder="https://example.com/audio.mp3"
                    className="border-3 border-black rounded-xl font-bold text-sm h-11 bg-[#f7f7f7]"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    onClick={() => setAudioModalOpen(false)}
                    className="border-3 border-black rounded-xl bg-gray-200 hover:bg-gray-300 text-black font-black"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="border-3 border-black rounded-xl bg-yellow-300 hover:bg-yellow-400 text-black font-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
                  >
                    Play Audio for Everyone 🎵
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleImageUpload}
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            hidden
            onChange={handleVideoUpload}
          />

          <div className="relative w-full flex items-center bg-white border-4 border-black rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Type message or paste URL..."
              className="
                w-full
                py-4
                pl-6
                pr-20
                text-lg
                sm:text-xl
                font-bold
                bg-transparent
                focus:outline-none
                text-black
              "
            />

            <button
              onClick={() => sendMessage()}
              className="
                absolute
                right-3
                p-2.5
                bg-black
                text-white
                rounded-xl
                border-2
                border-black
                hover:bg-neutral-800
                transition-colors
                cursor-pointer
                flex
                items-center
                justify-center
              "
              title="Send Message"
            >
              <Send size={18} className="stroke-[2.5]" />
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
