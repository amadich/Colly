"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import SuccessDialog from "@/components/feedback/SuccessDialog";
import ErrorDialog from "@/components/feedback/ErrorDialog";
import {
  Users,
  ChevronLeft,
  UserPlus,
  MessageCircle,
  User,
  Ban,
  Clock,
  Check,
  X,
  UserCheck,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  sendFriendRequest,
  getFriendshipStatus,
  acceptFriendRequest,
  rejectFriendRequest,
  FriendshipStatus,
} from "@/features/friends/lib/friends.api";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { useDmStore } from "@/features/chat/store/dm.store";

type OnlineUser = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  avatar: string;
};

type OnlineUsersProps = {
  users: OnlineUser[];
  unreadSenders?: Set<string>;
  onClearUnread?: (username: string) => void;
};

function OnlineUserItem({ user, currentUser, openDm, router, setSuccessOpen, setSuccessMsg, setErrorOpen, setErrorMessage, onClearUnread }: any) {
  const isSelf = currentUser?.id === user.id;
  const [friendship, setFriendship] = useState<FriendshipStatus>({ status: "NONE" });

  useEffect(() => {
    if (!isSelf && user.id) {
      getFriendshipStatus(user.id)
        .then((res) => setFriendship(res))
        .catch(() => setFriendship({ status: "NONE" }));
    }
  }, [user.id, isSelf]);

  const handleAddFriend = async () => {
    try {
      await sendFriendRequest(user.id);
      setSuccessMsg(`Friend request sent to @${user.username}.`);
      setSuccessOpen(true);
      const res = await getFriendshipStatus(user.id);
      setFriendship(res);
    } catch (error: any) {
      setErrorMessage(error?.message || "Something went wrong");
      setErrorOpen(true);
    }
  };

  const handleAccept = async () => {
    if (!friendship.requestId) return;
    try {
      await acceptFriendRequest(friendship.requestId);
      setSuccessMsg(`You are now friends with @${user.username}! 🎉`);
      setSuccessOpen(true);
      const res = await getFriendshipStatus(user.id);
      setFriendship(res);
    } catch (error: any) {
      setErrorMessage(error?.message || "Failed to accept request");
      setErrorOpen(true);
    }
  };

  const handleReject = async () => {
    if (!friendship.requestId) return;
    try {
      await rejectFriendRequest(friendship.requestId);
      const res = await getFriendshipStatus(user.id);
      setFriendship(res);
    } catch (error: any) {
      setErrorMessage(error?.message || "Failed to reject request");
      setErrorOpen(true);
    }
  };

  const handleBlockUser = async () => {
    const confirmed = confirm(`Are you sure you want to block @${user.username}?`);
    if (!confirmed) return;
    try {
      await apiFetch(`/users/block/${user.id}`, { method: "POST" });
      setSuccessMsg(`Successfully blocked @${user.username}.`);
      setSuccessOpen(true);
    } catch (error: any) {
      setErrorMessage(error?.message || "Something went wrong");
      setErrorOpen(true);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <motion.button
          whileHover={{ x: 4 }}
          onClick={() => onClearUnread?.(user.username)}
          className="
            relative
            w-full
            flex
            items-center
            gap-3
            p-2.5
            rounded-2xl
            border-2
            border-black
            bg-[#fcfcfc]
            hover:bg-yellow-50
            transition-all
            shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
            cursor-pointer
          "
        >
          {/* AVATAR */}
          <div
            className="
              relative
              w-10
              h-10
              rounded-xl
              border-2
              border-black
              overflow-hidden
              bg-[#5da9ff]
              shrink-0
              shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
            "
          >
            {user.avatar ? (
              <Image
                src={user.avatar}
                alt={user.username}
                fill
                sizes="40px"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-black text-xs">
                {user.firstName?.[0] || "?"}
              </div>
            )}

            {/* ONLINE DOT */}
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{
                repeat: Infinity,
                duration: 2,
              }}
              className="
                absolute
                bottom-0.5
                right-0.5
                w-2.5 h-2.5
                rounded-full
                bg-green-500
                border border-black
              "
            />
          </div>

          {/* USER INFO */}
          <div className="flex flex-col overflow-hidden text-left min-w-0 flex-1">
            <span className="font-black text-xs lowercase truncate flex items-center gap-1.5">
              {user.firstName || user.username}
              {isSelf && (
                <span className="text-[9px] font-black uppercase bg-black text-white px-1.5 py-0.5 rounded">You</span>
              )}
            </span>

            <span className="text-[10px] font-bold uppercase text-gray-400 truncate">
              @{user.username}
            </span>
          </div>
        </motion.button>
      </DropdownMenuTrigger>

      {/* DROPDOWN */}
      <DropdownMenuContent
        side="right"
        align="start"
        className="
          border-4
          border-black
          rounded-2xl
          bg-white
          p-2
          min-w-56
          shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]
          z-[100]
        "
      >
        <div className="px-3 py-1.5 border-b-2 border-dashed border-black mb-1">
          <p className="font-black text-xs truncate flex items-center gap-1.5">
            {user.firstName || user.username} {user.lastName}
          </p>
          <p className="text-[10px] font-bold text-gray-400">@{user.username}</p>
        </div>

        {!isSelf && (
          <>
            {friendship.status === "FRIENDS" && (
              <div className="px-3 py-2 text-xs font-black text-emerald-700 mb-1 flex items-center gap-2">
                <UserCheck size={14} />
                <span>You are Friends</span>
              </div>
            )}

            {friendship.status === "PENDING_SENT" && (
              <div className="px-3 py-2 text-xs font-black text-amber-700 mb-1 flex items-center gap-2">
                <Clock size={14} />
                <span>Request Pending</span>
              </div>
            )}

            {friendship.status === "PENDING_RECEIVED" && (
              <div className="flex flex-col gap-1.5 p-1 mb-1 bg-yellow-100 rounded-xl border-2 border-black">
                <span className="text-[10px] font-black uppercase text-center text-black">Friend Request</span>
                <div className="flex items-center gap-1.5">
                  <DropdownMenuItem
                    onClick={handleAccept}
                    className="flex-1 rounded-lg cursor-pointer font-bold text-xs bg-[#4ade80] text-black hover:bg-[#38bdf8] flex items-center justify-center gap-1 py-2 border border-black"
                  >
                    <Check size={14} strokeWidth={3} />
                    <span>Accept</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleReject}
                    className="flex-1 rounded-lg cursor-pointer font-bold text-xs bg-red-300 text-black hover:bg-red-400 flex items-center justify-center gap-1 py-2 border border-black"
                  >
                    <X size={14} strokeWidth={3} />
                    <span>Reject</span>
                  </DropdownMenuItem>
                </div>
              </div>
            )}

            {friendship.status === "NONE" && (
              <DropdownMenuItem
                onClick={handleAddFriend}
                className="
                  rounded-xl
                  cursor-pointer
                  font-bold
                  text-xs
                  flex
                  items-center
                  gap-2
                  py-2.5
                  hover:bg-gray-100
                "
              >
                <UserPlus size={15} />
                <span>Add Friend</span>
              </DropdownMenuItem>
            )}

            {/* MESSAGE */}
            <DropdownMenuItem
              onClick={() => {
                openDm(user);
              }}
              className="
                rounded-xl
                cursor-pointer
                font-bold
                text-xs
                flex
                items-center
                gap-2
                py-2.5
                hover:bg-gray-100
              "
            >
              <MessageCircle size={15} />
              <span>Send Message</span>
            </DropdownMenuItem>
          </>
        )}

        {/* PROFILE */}
        <DropdownMenuItem
          onClick={() => router.push(`/profile/${user.id}`)}
          className="
            rounded-xl
            cursor-pointer
            font-bold
            text-xs
            flex
            items-center
            gap-2
            py-2.5
            hover:bg-gray-100
          "
        >
          <User size={15} />
          <span>View Profile</span>
        </DropdownMenuItem>

        {!isSelf && (
          /* BLOCK */
          <DropdownMenuItem
            onClick={handleBlockUser}
            className="
              rounded-xl
              cursor-pointer
              font-bold
              text-xs
              text-red-600
              flex
              items-center
              gap-2
              py-2.5
              hover:bg-red-50
            "
          >
            <Ban size={15} />
            <span>Block User</span>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function OnlineUsers({ users, unreadSenders, onClearUnread }: OnlineUsersProps) {
  const router = useRouter();
  const currentUser = useAuthStore((s) => s.user);
  const [isExpanded, setIsExpanded] = useState(true);
  const [successOpen, setSuccessOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState("Action completed successfully!");
  const [errorOpen, setErrorOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const openDm = useDmStore((s) => s.openDm);

  const uniqueUsers = Array.from(
    new Map(users.map((user) => [user.username, user])).values(),
  );

  return (
    <>
      <aside
        className={`
          fixed
          top-6
          left-6
          z-50
          transition-all
          duration-300
          ease-in-out
          ${isExpanded ? "w-64 sm:w-72" : "w-16"}
        `}
      >
        <div
          className="
            bg-white
            border-4
            border-black
            rounded-[28px]
            shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]
            overflow-hidden
            flex
            flex-col
          "
        >
          {/* HEADER */}
          <div
            className="
              bg-[#ffeb3b]
              border-b-4
              border-black
              p-4
              flex
              items-center
              justify-between
            "
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div
                className="
                  w-8
                  h-8
                  rounded-xl
                  border-2
                  border-black
                  bg-white
                  flex
                  items-center
                  justify-center
                  shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
                  shrink-0
                "
              >
                <Users size={16} strokeWidth={3} />
              </div>

              {isExpanded && (
                <div className="flex flex-col truncate">
                  <h2 className="font-black text-sm uppercase italic tracking-tight truncate">
                    Online Users
                  </h2>
                  <span className="text-[10px] font-bold text-gray-700">
                    {uniqueUsers.length} Active in Room
                  </span>
                </div>
              )}
            </div>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsExpanded(!isExpanded)}
              className="
                w-8
                h-8
                rounded-xl
                border-2
                border-black
                bg-white
                flex
                items-center
                justify-center
                shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
                cursor-pointer
                shrink-0
              "
            >
              <ChevronLeft
                size={18}
                strokeWidth={3}
                className={`transition-transform duration-300 ${
                  isExpanded ? "" : "rotate-180"
                }`}
              />
            </motion.button>
          </div>

          {/* LIST */}
          {isExpanded && (
            <div className="p-3 max-h-[60vh] overflow-y-auto flex flex-col gap-2.5 custom-scrollbar">
              {uniqueUsers.map((user) => (
                <OnlineUserItem
                  key={user.id || user.username}
                  user={user}
                  currentUser={currentUser}
                  openDm={openDm}
                  router={router}
                  setSuccessOpen={setSuccessOpen}
                  setSuccessMsg={setSuccessMsg}
                  setErrorOpen={setErrorOpen}
                  setErrorMessage={setErrorMessage}
                  onClearUnread={onClearUnread}
                />
              ))}

              {uniqueUsers.length === 0 && (
                <div
                  className="
                    border-[3px]
                    border-dashed
                    border-black
                    rounded-2xl
                    py-8
                    text-center
                    text-gray-400
                    font-black
                    uppercase
                    text-xs
                  "
                >
                  No users online...
                </div>
              )}
            </div>
          )}
        </div>
      </aside>

      <SuccessDialog
        open={successOpen}
        onOpenChange={setSuccessOpen}
        title="Action Completed"
        description={successMsg}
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
