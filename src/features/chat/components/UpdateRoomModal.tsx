"use client";

import { useState } from "react";
import { ActiveRoom } from "./ActiveRooms";
import UserSelector from "@/features/user/components/UserSelector";
import { User } from "@/features/user/types/user.types";
import { Trash2, X, Lock, Globe, Users, Shield, Save } from "lucide-react";
import { motion } from "framer-motion";

type Props = {
  room: ActiveRoom;
  onClose: () => void;
  onUpdated: () => void;
};

export default function UpdateRoomModal({ room, onClose, onUpdated }: Props) {
  const [name, setName] = useState(room.name);
  const [description, setDescription] = useState(room.description);
  const [isPrivate, setIsPrivate] = useState(room.isPrivate);
  const [maxMembers, setMaxMembers] = useState(room.maxMembers);
  const [loading, setLoading] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<User[]>(
    room.users.map((user) => ({
      id: user.id,
      username: user.username,
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      avatar: user.avatar ?? "",
      email: "",
      age: 0,
      gender: "",
      role: "USER",
    }))
  );

  const handleUpdate = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rooms/${room.id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            description,
            isPrivate,
            maxMembers,
            memberIds: selectedUsers.map((user) => user.id),
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to update room");
      }

      onUpdated();
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = confirm("Are you sure you want to delete this room?");
    if (!confirmed) return;

    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rooms/${room.id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Failed to delete room");
      }

      window.location.href = "/rooms";
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-xl bg-white rounded-3xl border-4 border-black p-6 md:p-8 relative z-[10000] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-h-[90vh] overflow-y-auto custom-scrollbar flex flex-col gap-5"
      >
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between pb-4 border-b-3 border-dashed border-black">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl border-3 border-black bg-yellow-300 flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <Shield className="w-6 h-6 text-black stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-2xl font-black italic uppercase tracking-tight">
                Update Room
              </h2>
              <p className="text-xs font-bold text-gray-500">
                Modify terminal details & access settings
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl border-2 border-black bg-neutral-100 flex items-center justify-center hover:bg-neutral-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* FORM FIELDS */}
        <div className="flex flex-col gap-4">
          <div>
            <label className="block mb-1.5 text-xs font-black uppercase tracking-wider text-gray-500">
              Room Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Room name..."
              className="w-full h-12 rounded-xl border-3 border-black px-4 text-sm font-bold bg-[#f7f7f7] focus:bg-white focus:outline-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            />
          </div>

          <div>
            <label className="block mb-1.5 text-xs font-black uppercase tracking-wider text-gray-500">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Room description..."
              className="w-full min-h-24 rounded-xl border-3 border-black p-3 text-sm font-bold bg-[#f7f7f7] focus:bg-white focus:outline-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1.5 text-xs font-black uppercase tracking-wider text-gray-500">
                Max Members Capacity
              </label>
              <div className="relative">
                <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 stroke-[2.5]" />
                <input
                  type="number"
                  min="2"
                  max="500"
                  value={maxMembers}
                  onChange={(e) => setMaxMembers(Number(e.target.value))}
                  className="w-full h-12 rounded-xl border-3 border-black pl-10 pr-4 text-sm font-bold bg-[#f7f7f7] focus:bg-white focus:outline-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                />
              </div>
            </div>

            <div>
              <label className="block mb-1.5 text-xs font-black uppercase tracking-wider text-gray-500">
                Privacy Status
              </label>
              <button
                type="button"
                onClick={() => setIsPrivate(!isPrivate)}
                className={`w-full h-12 rounded-xl border-3 border-black px-4 flex items-center justify-between font-black text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer transition-all ${
                  isPrivate ? "bg-yellow-300" : "bg-[#d9ffd6]"
                }`}
              >
                <div className="flex items-center gap-2">
                  {isPrivate ? (
                    <Lock className="w-4 h-4 stroke-[2.5]" />
                  ) : (
                    <Globe className="w-4 h-4 stroke-[2.5]" />
                  )}
                  <span>{isPrivate ? "Private Room" : "Public Room"}</span>
                </div>
                <span className="text-[10px] uppercase underline">Toggle</span>
              </button>
            </div>
          </div>

          <div className="border-3 border-black rounded-2xl p-4 bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <UserSelector
              selectedUsers={selectedUsers}
              setSelectedUsers={setSelectedUsers}
            />
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex items-center gap-3 pt-3 border-t-3 border-dashed border-black">
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="h-12 w-12 rounded-xl border-3 border-black bg-red-500 text-white flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all cursor-pointer shrink-0"
              title="Delete Room"
            >
              <Trash2 className="w-5 h-5 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 rounded-xl border-3 border-black bg-neutral-100 font-black text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-neutral-200 transition-all cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleUpdate}
              disabled={loading}
              className="flex-1 h-12 rounded-xl border-3 border-black bg-black text-white font-black text-xs flex items-center justify-center gap-2 shadow-[2px_2px_0px_0px_#4ade80] hover:shadow-none transition-all cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4 stroke-[2.5]" />
              <span>{loading ? "Updating..." : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
