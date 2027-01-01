"use client";

import Image from "next/image";
import ChatBubble from "./ChatBubble";
import { BubbleMessage } from "../types/chat.types";
import { useState } from "react";
import { motion } from "framer-motion";
import { UserPlus, MessageCircle, User, Ban } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { sendFriendRequest } from "@/features/friends/lib/friends.api";
import SuccessDialog from "@/components/feedback/SuccessDialog";
import ErrorDialog from "@/components/feedback/ErrorDialog";
import { useDmStore } from "@/features/chat/store/dm.store";
import { useVoiceStore } from "../store/voice.store";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/features/auth/store/auth.store";

interface Props {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  avatar: string;
  activeBubble?: BubbleMessage;
  style: string;
  isFullscreenMode?: boolean;
  alpha?: number;
  bubbleColor?: string;
  hasNotification?: boolean;
  onClearUnread?: (username: string) => void;
}

export default function UserAvatar({
  id,
  username,
  firstName,
  lastName,
  avatar,
  activeBubble,
  style,
  isFullscreenMode = false,
  alpha = 100,
  bubbleColor = "white",
  hasNotification = false,
  onClearUnread,
}: Props) {
  const router = useRouter();
  const currentUser = useAuthStore((s) => s.user);
  const isSelf = currentUser?.id === id;
  const [successOpen, setSuccessOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("Friend request sent successfully!");
  const [errorOpen, setErrorOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const openDm = useDmStore((s) => s.openDm);
  const speakingUsers = useVoiceStore((s) => s.speakingUsers);
  const isSpeaking = speakingUsers.has(username);

  const isHidden = isFullscreenMode && alpha === 0;

  const handleAddFriend = async () => {
    try {
      await sendFriendRequest(id);
      setSuccessMessage(`Friend request sent to @${username}.`);
      setSuccessOpen(true);
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error?.message || "Something went wrong");
      setErrorOpen(true);
    }
  };

  const handleBlockUser = async () => {
    const confirmed = confirm(`Are you sure you want to block @${username}?`);
    if (!confirmed) return;

    try {
      await apiFetch(`/users/block/${id}`, { method: "POST" });
      setSuccessMessage(`Successfully blocked @${username}.`);
      setSuccessOpen(true);
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error?.message || "Something went wrong");
      setErrorOpen(true);
    }
  };

  return (
    <>
      <div
        style={{
          opacity: isFullscreenMode ? alpha / 100 : 0.95,
        }}
        className={`
          absolute
          scale-90
          sm:scale-95
          ${style}
          flex
          flex-col
          items-center
          transition-opacity
          duration-200
          ease-out
          ${isFullscreenMode ? "z-50" : "z-10"}
          ${isHidden ? "pointer-events-none select-none invisible opacity-0!" : "visible"}
        `}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="relative cursor-pointer group">
              {activeBubble && (
                <ChatBubble
                  className=""
                  content={activeBubble.content}
                  color={bubbleColor}
                />
              )}
              {hasNotification && (
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{
                    scale: [1, 1.3, 1],
                    rotate: [0, -15, 15, -10, 10, 0],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.6,
                    ease: "easeInOut",
                  }}
                  className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-red-500 border-3 border-black text-white font-black text-sm flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] z-30"
                  title="New Message!"
                >
                  !
                </motion.div>
              )}

              {isSpeaking && (
                <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-emerald-500 border-2 border-black flex items-center justify-center text-white text-[10px] font-black z-30 animate-bounce shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  🎤
                </div>
              )}

              <div
                className={`
                  w-20
                  h-20
                  sm:w-28
                  sm:h-28
                  md:w-32
                  md:h-32
                  rounded-[24px]
                  sm:rounded-[30px]
                  overflow-hidden
                  border-3
                  border-black
                  bg-white
                  shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
                  transition-transform
                  group-hover:scale-105
                  ${isSpeaking ? "ring-4 ring-green-400 animate-pulse scale-105 shadow-[0_0_25px_rgba(74,222,128,0.9)]" : ""}
                `}
              >
                <Image
                  src={avatar}
                  alt={username}
                  width={128}
                  height={128}
                  title={`Click for actions: ${username}`}
                  className="object-cover w-full h-full"
                />
              </div>

              {/* ACTION TOOLTIP BADGE */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-black text-white text-[9px] font-black px-2 py-0.5 rounded-md border border-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                Click for Menu
              </div>
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            side="bottom"
            align="center"
            className="border-3 border-black rounded-2xl bg-white p-2 min-w-48 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] z-[100]"
          >
            <div className="px-3 py-1.5 border-b-2 border-dashed border-black mb-1">
              <p className="font-black text-xs truncate flex items-center gap-1.5">
                {firstName || username} {lastName}
                {isSelf && (
                  <span className="text-[9px] font-black uppercase bg-black text-white px-1.5 py-0.5 rounded">You</span>
                )}
              </p>
              <p className="text-[10px] font-bold text-gray-400">@{username}</p>
            </div>

            {!isSelf && (
              <>
                <DropdownMenuItem
                  onClick={handleAddFriend}
                  className="rounded-xl cursor-pointer font-bold text-xs flex items-center gap-2 py-2.5 hover:bg-gray-100"
                >
                  <UserPlus size={15} />
                  <span>Add Friend</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => openDm({ id, username, firstName, lastName, avatar })}
                  className="rounded-xl cursor-pointer font-bold text-xs flex items-center gap-2 py-2.5 hover:bg-gray-100"
                >
                  <MessageCircle size={15} />
                  <span>Send Message</span>
                </DropdownMenuItem>
              </>
            )}

            <DropdownMenuItem
              onClick={() => router.push(`/profile/${id}`)}
              className="rounded-xl cursor-pointer font-bold text-xs flex items-center gap-2 py-2.5 hover:bg-gray-100"
            >
              <User size={15} />
              <span>View Profile</span>
            </DropdownMenuItem>

            {!isSelf && (
              <DropdownMenuItem
                onClick={handleBlockUser}
                className="rounded-xl cursor-pointer font-bold text-xs text-red-600 flex items-center gap-2 py-2.5 hover:bg-red-50"
              >
                <Ban size={15} />
                <span>Block User</span>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <span className="mt-1.5 sm:mt-2 font-bold text-xs sm:text-sm md:text-base whitespace-nowrap bg-white border-2 border-black px-2.5 py-0.5 rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          {firstName || username} {lastName}
        </span>
      </div>

      <SuccessDialog
        open={successOpen}
        onOpenChange={setSuccessOpen}
        title="Action Completed"
        description={successMessage}
      />

      <ErrorDialog
        open={errorOpen}
        onOpenChange={setErrorOpen}
        title="Cannot Complete Action"
        description={errorMessage}
      />
    </>
  );
}
