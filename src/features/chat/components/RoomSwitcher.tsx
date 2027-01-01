"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Globe,
  Lock,
  Users,
  ChevronDown,
  ChevronUp,
  Compass,
  Plus,
  ArrowRight,
  Radio,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export type SwitchRoom = {
  id: string;
  name: string;
  description: string;
  isPrivate: boolean;
  onlineCount: number;
  users: {
    username: string;
    avatar: string;
  }[];
};

interface Props {
  rooms: SwitchRoom[];
  currentRoomId: string;
}

export default function RoomSwitcher({ rooms, currentRoomId }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  const currentRoom = rooms.find((r) => r.id === currentRoomId);

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm flex flex-col items-center">
      {/* TOGGLE BUTTON - Neobrutalist Pill */}
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => setIsOpen(!isOpen)}
        className="
          flex items-center gap-2 px-5 py-2
          bg-white border-3 border-black rounded-full
          shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]
          font-black text-xs z-60 mb-1 cursor-pointer
        "
      >
        <Compass className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
        <span className="truncate max-w-[140px] sm:max-w-[180px]">
          {currentRoom ? currentRoom.name : "Switch Room"}
        </span>
        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </motion.button>

      {/* DROPDOWN PANEL */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
            className="
              w-full
              bg-white
              border-3
              border-black
              rounded-3xl
              shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]
              p-4
              overflow-hidden
            "
          >
            {/* HEADER */}
            <div className="mb-3 pb-2 border-b-2 border-dashed border-black flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg border-2 border-black bg-[#d9ffd6] flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-black stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-lg font-black italic uppercase tracking-tight">
                    Rooms
                  </h2>
                  <p className="text-[10px] font-bold text-gray-500">
                    Switch active hub
                  </p>
                </div>
              </div>

              <Link
                href="/create-room"
                className="h-8 px-3 rounded-lg border-2 border-black bg-[#4ade80] font-black text-[11px] flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>New</span>
              </Link>
            </div>

            {/* ROOMS LIST */}
            <motion.div
              className="flex flex-col gap-2.5 max-h-60 overflow-y-auto pr-1 custom-scrollbar"
              initial="hidden"
              animate="show"
              variants={{
                show: { transition: { staggerChildren: 0.04 } },
              }}
            >
              {rooms.map((room) => {
                const isActive = room.id === currentRoomId;

                return (
                  <motion.div
                    key={room.id}
                    variants={{
                      hidden: { opacity: 0, x: -10 },
                      show: { opacity: 1, x: 0 },
                    }}
                  >
                    <Link
                      href={`/chat/${room.id}`}
                      onClick={() => setIsOpen(false)}
                      className={`
                        block
                        border-2
                        border-black
                        rounded-xl
                        p-2.5
                        transition-all
                        hover:translate-x-0.5
                        hover:translate-y-0.5
                        hover:shadow-none
                        shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]
                        ${isActive ? "bg-[#d9ffd6]" : "bg-white"}
                      `}
                    >
                      {/* TOP */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className={`w-6 h-6 rounded-md border border-black flex items-center justify-center shrink-0 ${room.isPrivate ? "bg-yellow-300" : "bg-white"}`}>
                            {room.isPrivate ? (
                              <Lock className="w-3 h-3 text-black stroke-[2.5]" />
                            ) : (
                              <Globe className="w-3 h-3 text-black stroke-[2.5]" />
                            )}
                          </div>
                          <span className="font-black text-xs truncate uppercase">
                            {room.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 text-[10px] font-bold bg-black text-white px-2 py-0.5 rounded-full shrink-0">
                          <Radio className="w-2.5 h-2.5 text-[#4ade80] animate-pulse" />
                          <span>{room.onlineCount}</span>
                        </div>
                      </div>

                      {/* AVATARS & STATUS */}
                      <div className="flex items-center justify-between pt-1 border-t border-black/10 text-[10px]">
                        <div className="flex items-center -space-x-1.5 overflow-hidden py-0.5">
                          {room.users.slice(0, 4).map((user) => (
                            <img
                              key={user.username}
                              src={user.avatar}
                              alt={user.username}
                              className="w-5 h-5 rounded-md border border-black object-cover bg-[#5da9ff] shrink-0"
                            />
                          ))}

                          {room.users.length > 4 && (
                            <div className="w-5 h-5 rounded-md border border-black bg-yellow-300 flex items-center justify-center font-black text-[8px] shrink-0">
                              +{room.users.length - 4}
                            </div>
                          )}

                          {room.users.length === 0 && (
                            <span className="text-[10px] italic text-gray-400 font-bold">
                              Empty
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 font-black text-[10px]">
                          {isActive ? (
                            <span className="text-emerald-700 flex items-center gap-0.5">
                              <ShieldCheck className="w-3 h-3" />
                              Active
                            </span>
                          ) : (
                            <span className="flex items-center gap-0.5">
                              <span>Join</span>
                              <ArrowRight className="w-3 h-3 stroke-[3]" />
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
