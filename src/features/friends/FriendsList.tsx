"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Users,
  Search,
  UserCheck,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  Bell,
  Check,
  X,
  Mail,
  Activity,
  ArrowRight,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useRouter } from "next/navigation";

type Friend = {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  avatar: string;
  email?: string;
};

type FriendRequest = {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  avatar: string;
};

export default function FriendsList() {
  const router = useRouter();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"friends" | "requests">("friends");

  const loadData = async () => {
    try {
      setLoading(true);
      const [friendsData, requestsData] = await Promise.all([
        apiFetch<Friend[]>("/friends"),
        apiFetch<FriendRequest[]>("/friends/requests").catch(() => []),
      ]);
      setFriends(friendsData || []);
      setRequests(requestsData || []);
    } catch (error) {
      console.error("FAILED TO LOAD FRIENDS DATA", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAccept = async (requestId: string) => {
    try {
      await apiFetch(`/friends/accept/${requestId}`, { method: "PUT" });
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      await apiFetch(`/friends/reject/${requestId}`, { method: "PUT" });
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredFriends = useMemo(() => {
    return friends.filter(
      (f) =>
        f.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.username.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [friends, searchQuery]);

  if (loading) {
    return (
      <div className="w-full border-3 border-black rounded-3xl p-8 bg-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] text-center flex flex-col items-center justify-center gap-3">
        <Sparkles className="w-8 h-8 animate-spin text-emerald-500 stroke-[2.5]" />
        <h2 className="text-xl font-black italic uppercase">Loading Friends...</h2>
      </div>
    );
  }

  return (
    <div className="w-full border-3 border-black rounded-3xl bg-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] overflow-hidden flex flex-col">
      {/* HEADER BAR */}
      <div className="border-b-3 border-black bg-[#d9ffd6] px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl border-2 border-black bg-white flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] shrink-0">
            <Users className="w-5 h-5 text-black stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black italic uppercase tracking-tight">
              Friends Hub
            </h1>
            <p className="text-[11px] sm:text-xs font-bold text-gray-700">
              Academy network & connections
            </p>
          </div>
        </div>

        {/* TABS SWITCHER */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab("friends")}
            className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-xl border-2 border-black font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer transition-all ${
              activeTab === "friends" ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Friends ({friends.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("requests")}
            className={`relative flex-1 sm:flex-initial px-3.5 py-2 rounded-xl border-2 border-black font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer transition-all ${
              activeTab === "requests" ? "bg-black text-white" : "bg-yellow-300 text-black hover:bg-yellow-400"
            }`}
          >
            <Bell className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Requests</span>
            {requests.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 text-white font-black text-[9px] flex items-center justify-center border border-black">
                {requests.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* SEARCH TOOLBAR (ONLY FOR FRIENDS TAB) */}
      {activeTab === "friends" && (
        <div className="p-4 pb-2 border-b-2 border-dashed border-black bg-[#fcfcfc]">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 stroke-[2.5]" />
            <input
              type="text"
              placeholder="Search friends..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-11 rounded-xl border-2 border-black pl-10 pr-3 text-xs font-bold bg-white focus:outline-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
            />
          </div>
        </div>
      )}

      {/* TAB CONTENT: FRIENDS */}
      {activeTab === "friends" && (
        <div className="p-4 sm:p-5 flex flex-col gap-3 min-h-[300px]">
          {filteredFriends.length === 0 && (
            <div className="my-8 text-center p-6 border-3 border-dashed border-black rounded-2xl bg-amber-50">
              <Activity className="w-10 h-10 mx-auto mb-2 text-amber-500 stroke-[2.5]" />
              <h3 className="text-xl font-black italic uppercase mb-1">
                {searchQuery ? "No Friends Found" : "No Friends Yet"}
              </h3>
              <p className="text-xs font-bold text-gray-600 mb-3">
                {searchQuery
                  ? `No friends matching "${searchQuery}"`
                  : "Connect with other students in active rooms."}
              </p>
              <button
                onClick={() => router.push("/rooms")}
                className="px-4 py-2.5 rounded-xl border-2 border-black bg-black text-white font-black text-xs shadow-[2px_2px_0px_0px_#4ade80] hover:shadow-none transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>Explore Rooms</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-3" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredFriends.map((friend, index) => (
              <motion.div
                key={friend.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                whileHover={{ x: 2, y: -1 }}
                className="border-2 border-black rounded-2xl bg-white p-3.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-xl border-2 border-black overflow-hidden bg-[#5da9ff] shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <Image
                      src={friend.avatar}
                      alt={friend.username}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-black" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <h3 className="font-black text-sm sm:text-base truncate leading-tight">
                        {friend.firstName} {friend.lastName}
                      </h3>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    </div>
                    <p className="text-[10px] font-bold uppercase text-gray-400 mt-0.5">
                      @{friend.username}
                    </p>
                    {friend.email && (
                      <p className="text-[11px] font-medium text-gray-500 truncate flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 shrink-0" />
                        {friend.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-dashed border-gray-200">
                  <span className="px-2.5 py-0.5 rounded-full border border-black bg-[#d9ffd6] font-black text-[9px] uppercase tracking-wider">
                    Connected
                  </span>

                  <button
                    onClick={() => router.push(`/chat`)}
                    className="h-8 px-3 rounded-lg border-2 border-black bg-black text-white font-black text-[11px] flex items-center gap-1 shadow-[2px_2px_0px_0px_#4ade80] hover:shadow-none transition-all cursor-pointer"
                  >
                    <MessageCircle className="w-3 h-3 stroke-[2.5]" />
                    <span>Message</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: REQUESTS */}
      {activeTab === "requests" && (
        <div className="p-4 sm:p-5 flex flex-col gap-3 min-h-[300px]">
          {requests.length === 0 && (
            <div className="my-8 text-center p-6 border-3 border-dashed border-black rounded-2xl bg-amber-50">
              <Bell className="w-10 h-10 mx-auto mb-2 text-amber-500 stroke-[2.5]" />
              <h3 className="text-xl font-black italic uppercase mb-1">
                No Pending Requests
              </h3>
              <p className="text-xs font-bold text-gray-600">
                You have no incoming friend requests right now.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {requests.map((request, index) => (
              <motion.div
                key={request.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="border-2 border-black rounded-2xl bg-white p-3.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-xl border-2 border-black overflow-hidden bg-yellow-300 shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <Image
                      src={request.avatar}
                      alt={request.username}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-black text-sm sm:text-base truncate leading-tight">
                      {request.firstName} {request.lastName}
                    </h3>
                    <p className="text-[10px] font-bold uppercase text-gray-400 mt-0.5">
                      @{request.username}
                    </p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full border border-black bg-yellow-200 text-[9px] font-black uppercase tracking-wider">
                      Wants to connect
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-dashed border-gray-200">
                  <button
                    onClick={() => handleAccept(request.id)}
                    className="flex-1 h-9 rounded-xl border-2 border-black bg-[#4ade80] text-black font-black text-[11px] flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Accept</span>
                  </button>

                  <button
                    onClick={() => handleReject(request.id)}
                    className="flex-1 h-9 rounded-xl border-2 border-black bg-red-400 text-black font-black text-[11px] flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Reject</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
