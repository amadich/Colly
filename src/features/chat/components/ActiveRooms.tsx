"use client";
import Link from "next/link";
import Image from "next/image";
import {
  Users,
  Lock,
  Globe,
  ArrowRight,
  MessageCircle,
  Search,
  Plus,
  Sparkles,
  ShieldCheck,
  Crown,
  Activity,
  UserCheck,
} from "lucide-react";
import { motion, Variants } from "framer-motion";
import { useState, useMemo } from "react";
import UpdateRoomModal from "./UpdateRoomModal";
import { useRouter } from "next/navigation";

type RoomUser = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  avatar: string;
};

export type ActiveRoom = {
  id: string;
  name: string;
  description: string;
  isPrivate: boolean;
  maxMembers: number;
  users: RoomUser[];
  onlineCount: number;
  isOwner: boolean;
};

type ActiveRoomsProps = {
  rooms: ActiveRoom[];
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 15, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 140, damping: 16 },
  },
};

export default function ActiveRooms({ rooms }: ActiveRoomsProps) {
  const router = useRouter();
  const [editingRoom, setEditingRoom] = useState<ActiveRoom | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState<"all" | "public" | "private" | "mine">("all");

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const matchesSearch =
        room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.description.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (filterTab === "public") return !room.isPrivate;
      if (filterTab === "private") return room.isPrivate;
      if (filterTab === "mine") return room.isOwner;

      return true;
    });
  }, [rooms, searchQuery, filterTab]);

  return (
    <motion.section
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="w-full h-full flex flex-col"
    >
      {/* HEADER & SEARCH TOOLBAR */}
      <div className="sticky top-0 bg-white/95 backdrop-blur-md pb-4 pt-1 border-b-3 border-dashed border-black z-30">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl border-3 border-black bg-[#d9ffd6] flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <Sparkles className="w-5 h-5 text-black stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-black italic tracking-tight uppercase">
                Active Rooms
              </h2>
              <p className="text-gray-500 text-xs font-bold">
                Academy conversational terminals
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push("/create-room")}
              className="h-10 px-3.5 rounded-xl border-3 border-black bg-[#4ade80] text-black font-black text-xs flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-3" />
              <span className="hidden sm:inline">New Room</span>
            </motion.button>

            <div className="h-10 w-10 rounded-xl border-3 border-black bg-yellow-300 flex items-center justify-center font-black text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              {rooms.length}
            </div>
          </div>
        </div>

        {/* SEARCH & FILTERS */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 stroke-[2.5]" />
            <input
              type="text"
              placeholder="Search active rooms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 rounded-xl border-2 border-black pl-10 pr-3 text-xs font-bold bg-[#f7f7f7] focus:bg-white focus:outline-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            {(
              [
                { id: "all", label: "All" },
                { id: "public", label: "Public" },
                { id: "private", label: "Private" },
                { id: "mine", label: "Mine" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterTab(tab.id)}
                className={`h-10 px-3 rounded-xl border-2 border-black font-black text-[11px] uppercase tracking-wider cursor-pointer transition-all ${
                  filterTab === tab.id
                    ? "bg-black text-white shadow-[2px_2px_0px_0px_#4ade80]"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* COMPACT RESPONSIVE ROOM CARDS LIST */}
      <div className="flex-1 overflow-y-auto pt-3 pb-6 flex flex-col gap-4 custom-scrollbar">
        {filteredRooms.length === 0 && (
          <div className="my-10 text-center p-6 border-3 border-black rounded-2xl bg-amber-50 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <Activity className="w-10 h-10 mx-auto mb-2 text-amber-500 stroke-[2.5]" />
            <h3 className="text-xl font-black italic uppercase mb-1">
              No Rooms Found
            </h3>
            <p className="text-xs font-bold text-gray-600 mb-3">
              {searchQuery
                ? `No rooms matching "${searchQuery}"`
                : "No rooms available in this view."}
            </p>
            <button
              onClick={() => router.push("/create-room")}
              className="px-4 py-2 rounded-xl border-2 border-black bg-black text-white font-black text-xs shadow-[2px_2px_0px_0px_#4ade80] hover:shadow-none transition-all cursor-pointer"
            >
              Create Room
            </button>
          </div>
        )}

        {filteredRooms.map((room) => {
          const occupancy = Math.min(
            100,
            Math.round((room.users.length / room.maxMembers) * 100),
          );

          return (
            <motion.div
              key={room.id}
              variants={cardVariants}
              whileHover={{ x: 2, y: -2 }}
              className="bg-white border-3 border-black rounded-2xl p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-3 relative transition-shadow"
            >
              {/* TOP CARD ROW */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 min-w-10 rounded-xl border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                      room.isPrivate ? "bg-yellow-300" : "bg-[#d9ffd6]"
                    }`}
                  >
                    {room.isPrivate ? (
                      <Lock className="w-4 h-4 text-black stroke-[2.5]" />
                    ) : (
                      <Globe className="w-4 h-4 text-black stroke-[2.5]" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-lg font-black truncate leading-snug">
                        {room.name}
                      </h3>
                      {room.isOwner && (
                        <span className="px-2 py-0.5 rounded-md border-2 border-black bg-black text-white font-black text-[9px] uppercase tracking-wider flex items-center gap-1">
                          <Crown className="w-3 h-3 text-yellow-400" />
                          Owner
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-bold text-gray-500 mt-0.5">
                      <span className="flex items-center gap-1 text-emerald-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                        {room.onlineCount} online
                      </span>
                      <span>•</span>
                      <span>Cap: {room.maxMembers}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {room.isOwner && (
                    <button
                      onClick={() => setEditingRoom(room)}
                      className="h-8 px-2.5 rounded-lg border-2 border-black bg-yellow-300 font-black text-[11px] hover:bg-yellow-400 active:scale-95 transition-transform cursor-pointer"
                      title="Edit Room Settings"
                    >
                      Edit
                    </button>
                  )}
                  <Link
                    href={`/chat/${room.id}`}
                    className="h-8 px-3 rounded-lg border-2 border-black bg-black text-white flex items-center gap-1 font-black text-[11px] shadow-[2px_2px_0px_0px_#4ade80] hover:shadow-none transition-all"
                  >
                    <span>Join</span>
                    <ArrowRight className="w-3 h-3 stroke-3" />
                  </Link>
                </div>
              </div>

              {/* DESCRIPTION */}
              <p className="text-gray-600 text-xs font-medium line-clamp-2 bg-neutral-50 px-2.5 py-2 rounded-xl border border-black/10">
                {room.description || "No description provided."}
              </p>

              {/* PARTICIPANTS & CAPACITY PROGRESS */}
              <div className="bg-[#fcfcfc] border border-black rounded-xl p-2.5 flex flex-col gap-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-black uppercase tracking-wider text-gray-400 flex items-center gap-1">
                    <UserCheck className="w-3 h-3" />
                    Members ({room.users.length}/{room.maxMembers})
                  </span>
                  <span className="font-black text-black">{occupancy}% full</span>
                </div>

                {/* MINI PROGRESS BAR */}
                <div className="w-full h-2 rounded-full border border-black bg-gray-100 overflow-hidden">
                  <div
                    className="h-full bg-[#4ade80] transition-all duration-300"
                    style={{ width: `${occupancy}%` }}
                  />
                </div>

                {/* AVATARS LIST */}
                <div className="flex items-center gap-1 overflow-x-auto py-0.5">
                  {room.users.slice(0, 5).map((user) => (
                    <div
                      key={user.username}
                      className="relative w-7 h-7 rounded-lg overflow-hidden border border-black bg-[#5da9ff] shrink-0"
                      title={user.username}
                    >
                      <Image
                        src={user.avatar}
                        alt={user.username}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                  {room.users.length > 5 && (
                    <div className="w-7 h-7 rounded-lg border border-black bg-yellow-300 flex items-center justify-center font-black text-[9px] shrink-0">
                      +{room.users.length - 5}
                    </div>
                  )}
                  {room.users.length === 0 && (
                    <span className="text-[11px] text-gray-400 font-bold italic">
                      No members inside yet.
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {editingRoom && (
        <UpdateRoomModal
          room={editingRoom}
          onClose={() => setEditingRoom(null)}
          onUpdated={() => window.location.reload()}
        />
      )}
    </motion.section>
  );
}
