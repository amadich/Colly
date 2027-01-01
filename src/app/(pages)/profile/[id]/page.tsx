"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Navbar from "@/features/home/components/Navbar";
import HomeButton from "@/components/customs/HomeButton";
import { User } from "@/features/user/types/user.types";
import { apiFetch } from "@/lib/api";
import { UserPlus, MessageCircle, ShieldCheck, Mail, Calendar } from "lucide-react";
import { sendFriendRequest } from "@/features/friends/lib/friends.api";
import SuccessDialog from "@/components/feedback/SuccessDialog";
import ErrorDialog from "@/components/feedback/ErrorDialog";
import { useDmStore } from "@/features/chat/store/dm.store";
import { useAuthStore } from "@/features/auth/store/auth.store";

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);
  const [errorOpen, setErrorOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const openDm = useDmStore((s) => s.openDm);
  const currentUser = useAuthStore((s) => s.user);
  const isSelf = currentUser?.id === profileUser?.id;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await apiFetch<User>(`/users/${userId}`);
        setProfileUser(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    if (userId) fetchProfile();
  }, [userId]);

  const handleAddFriend = async () => {
    try {
      await sendFriendRequest(userId);
      setSuccessOpen(true);
    } catch (e: any) {
      console.error(e);
      setErrorMessage(e?.message || "Something went wrong");
      setErrorOpen(true);
    }
  };

  if (loading) {
    return (
      <main className="h-screen w-screen flex items-center justify-center bg-[#f8fafc]">
        <h1 className="text-3xl font-black italic animate-pulse">Loading Profile...</h1>
      </main>
    );
  }

  if (error || !profileUser) {
    return (
      <main className="h-screen w-screen flex items-center justify-center bg-[#f8fafc] p-6">
        <div className="border-4 border-black rounded-3xl p-8 bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-center max-w-md w-full">
          <h1 className="text-3xl font-black mb-2 uppercase italic">Profile Not Found</h1>
          <p className="text-gray-500 font-bold mb-6">The requested user profile does not exist.</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 rounded-xl border-3 border-black bg-black text-white font-black text-xs shadow-[3px_3px_0px_0px_#4ade80]"
          >
            Return Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full bg-[#f8fafc] flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-2xl w-full mx-auto p-4 sm:p-6 md:p-8 flex flex-col justify-center">
        <div className="border-4 border-black rounded-[32px] bg-white p-6 sm:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden flex flex-col gap-6">
          {/* HEADER BANNER */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-[#d9ffd6] border-b-4 border-black -z-0" />

          <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-end gap-5 pt-12">
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl border-4 border-black overflow-hidden bg-[#5da9ff] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] shrink-0">
              <Image
                src={profileUser.avatar || "/assets/icons/avatar-homme.jpg"}
                alt={profileUser.username}
                fill
                className="object-cover"
              />
            </div>

            <div className="text-center sm:text-left flex-1 min-w-0">
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                  {profileUser.firstName} {profileUser.lastName}
                </h1>
                <ShieldCheck className="w-6 h-6 text-emerald-600" />
              </div>
              <p className="text-sm font-bold text-gray-500">@{profileUser.username}</p>
              <span className="inline-block mt-2 px-3 py-1 rounded-full border-2 border-black bg-yellow-300 font-black text-[10px] uppercase tracking-wider">
                {profileUser.role || "Student"}
              </span>
            </div>
          </div>

          {/* DETAILS GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl border-3 border-black bg-[#fcfcfc] flex items-center gap-3">
              <Mail className="w-5 h-5 text-gray-600 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase text-gray-400 block">Email Address</span>
                <span className="font-bold text-sm truncate block">{profileUser.email}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl border-3 border-black bg-[#fcfcfc] flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-600 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase text-gray-400 block">Age & Gender</span>
                <span className="font-bold text-sm truncate block">{profileUser.age} years old • {profileUser.gender}</span>
              </div>
            </div>
          </div>

          {/* ACTIONS */}
          {!isSelf && (
            <div className="flex items-center gap-3 pt-4 border-t-3 border-dashed border-black">
              <button
                onClick={handleAddFriend}
                className="flex-1 h-12 rounded-2xl border-3 border-black bg-[#4ade80] text-black font-black text-xs flex items-center justify-center gap-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4 stroke-[3]" />
                <span>Add Friend</span>
              </button>

              <button
                onClick={() => {
                  if (profileUser) {
                    openDm({
                      id: profileUser.id,
                      username: profileUser.username,
                      firstName: profileUser.firstName,
                      lastName: profileUser.lastName,
                      avatar: profileUser.avatar ?? "",
                    });
                  }
                }}
                className="flex-1 h-12 rounded-2xl border-3 border-black bg-black text-white font-black text-xs flex items-center justify-center gap-2 shadow-[3px_3px_0px_0px_#4ade80] hover:shadow-none transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 stroke-[2.5]" />
                <span>Send Message</span>
              </button>
            </div>
          )}
          {isSelf && (
            <div className="pt-4 border-t-3 border-dashed border-black text-center">
              <span className="font-black text-xs uppercase tracking-wider text-gray-400 bg-neutral-100 px-4 py-2 rounded-xl border-2 border-black inline-block">
                This is your profile ✨
              </span>
            </div>
          )}
        </div>
      </div>
      <HomeButton />

      <SuccessDialog
        open={successOpen}
        onOpenChange={setSuccessOpen}
        title="Friend Request Sent!"
        description={`Your friend request has been sent to @${profileUser.username}.`}
      />

      <ErrorDialog
        open={errorOpen}
        onOpenChange={setErrorOpen}
        title="Cannot Send Request"
        description={errorMessage}
      />
    </main>
  );
}
