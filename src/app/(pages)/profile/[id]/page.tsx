"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Navbar from "@/features/home/components/Navbar";
import HomeButton from "@/components/customs/HomeButton";
import { User } from "@/features/user/types/user.types";
import { apiFetch } from "@/lib/api";
import {
  UserPlus,
  MessageCircle,
  ShieldCheck,
  Mail,
  Calendar,
  MapPin,
  FileText,
  Users,
  Award,
  Sparkles,
  Star,
  Check,
  X,
  Clock,
  UserCheck,
} from "lucide-react";
import {
  getFriendshipStatus,
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  FriendshipStatus,
} from "@/features/friends/lib/friends.api";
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
  const [successMessage, setSuccessMessage] = useState("Your friend request has been sent!");

  const [friendship, setFriendship] = useState<FriendshipStatus>({ status: "NONE" });

  const openDm = useDmStore((s) => s.openDm);
  const currentUser = useAuthStore((s) => s.user);
  const isSelf = currentUser?.id === profileUser?.id;

  const fetchProfileAndStatus = useCallback(async () => {
    try {
      setLoading(true);
      const [profileData, statusData] = await Promise.all([
        apiFetch<User>(`/users/${userId}`),
        getFriendshipStatus(userId).catch(() => ({ status: "NONE" as const })),
      ]);
      setProfileUser(profileData);
      setFriendship(statusData);
    } catch (err) {
      console.error(err);
      setError("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchProfileAndStatus();
    }
  }, [userId, fetchProfileAndStatus]);

  const handleAddFriend = async () => {
    try {
      await sendFriendRequest(userId);
      setSuccessMessage(`Your friend request has been sent to @${profileUser?.username}.`);
      setSuccessOpen(true);
      await fetchProfileAndStatus();
    } catch (e: any) {
      console.error(e);
      setErrorMessage(e?.message || "Something went wrong");
      setErrorOpen(true);
    }
  };

  const handleAccept = async () => {
    if (!friendship.requestId) return;
    try {
      await acceptFriendRequest(friendship.requestId);
      setSuccessMessage(`You are now friends with @${profileUser?.username}! 🎉`);
      setSuccessOpen(true);
      await fetchProfileAndStatus();
    } catch (e: any) {
      console.error(e);
      setErrorMessage(e?.message || "Failed to accept request");
      setErrorOpen(true);
    }
  };

  const handleReject = async () => {
    if (!friendship.requestId) return;
    try {
      await rejectFriendRequest(friendship.requestId);
      await fetchProfileAndStatus();
    } catch (e: any) {
      console.error(e);
      setErrorMessage(e?.message || "Failed to reject request");
      setErrorOpen(true);
    }
  };

  if (loading) {
    return (
      <main className="h-screen w-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl border-4 border-black bg-yellow-300 animate-bounce flex items-center justify-center font-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            🚀
          </div>
          <h1 className="text-2xl font-black italic uppercase tracking-tight animate-pulse">Loading Profile...</h1>
        </div>
      </main>
    );
  }

  if (error || !profileUser) {
    return (
      <main className="h-screen w-screen flex items-center justify-center bg-[#f8fafc] p-6">
        <div className="border-4 border-black rounded-[32px] p-8 bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-center max-w-md w-full flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl border-3 border-black bg-red-200 flex items-center justify-center text-2xl font-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            ⚠️
          </div>
          <div>
            <h1 className="text-2xl font-black mb-1 uppercase italic">Profile Not Found</h1>
            <p className="text-gray-500 font-bold text-xs">The requested user profile does not exist or has been removed.</p>
          </div>
          <button
            onClick={() => router.push("/")}
            className="w-full h-12 rounded-xl border-3 border-black bg-black text-white font-black text-xs shadow-[3px_3px_0px_0px_#4ade80] hover:shadow-none transition-all cursor-pointer"
          >
            Return Home
          </button>
        </div>
      </main>
    );
  }

  // Database-backed privacy flags
  const showEmail = isSelf || profileUser.showEmail !== false;
  const showAgeGender = isSelf || profileUser.showAgeGender !== false;
  const showRole = isSelf || profileUser.showRole !== false;
  const showBio = isSelf || profileUser.showBio !== false;
  const showLocation = isSelf || profileUser.showLocation !== false;

  const bioText = profileUser.bio || "Building awesome chat rooms and connecting with friends on Colly 🚀";
  const locationText = profileUser.location || "Global / Web 🌍";
  const joinedDate = profileUser.createdAt
    ? new Date(profileUser.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })
    : "January 2025";

  return (
    <main className="min-h-screen w-full bg-[#f8fafc] flex flex-col selection:bg-yellow-300">
      <Navbar />
      <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 md:p-10 flex flex-col justify-center">
        <div className="border-4 border-black rounded-[36px] bg-white p-6 sm:p-8 md:p-10 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden flex flex-col gap-8">

          {/* VIBRANT NEO-BRUTALIST HEADER BANNER */}
          <div className="absolute top-0 left-0 right-0 h-44 bg-gradient-to-r from-[#d9ffd6] via-[#ffeb3b] to-[#5da9ff] border-b-4 border-black -z-0 overflow-hidden">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#000_2px,transparent_2px)] [background-size:20px_20px]" />
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full border-4 border-black/20 bg-white/20 blur-xl pointer-events-none" />
          </div>

          {/* TOP HEADER SECTION WITH AVATAR */}
          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-end gap-6 pt-16">
            <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-[28px] border-4 border-black overflow-hidden bg-[#5da9ff] shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] shrink-0 group">
              <Image
                src={profileUser.avatar || "/assets/icons/avatar-homme.jpg"}
                alt={profileUser.username}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute bottom-2 right-2 w-4 h-4 rounded-full bg-emerald-500 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" title="Online Status" />
            </div>

            <div className="text-center md:text-left flex-1 min-w-0">
              <div className="flex items-center justify-center md:justify-start gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-black">
                  {profileUser.firstName} {profileUser.lastName}
                </h1>
                <div className="flex items-center gap-1 bg-emerald-100 border-2 border-black px-2.5 py-1 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 stroke-[2.5]" />
                  <span className="text-[10px] font-black uppercase text-emerald-900">Verified</span>
                </div>
              </div>
              <p className="text-sm font-bold text-gray-500 mt-1">@{profileUser.username}</p>

              {/* BADGES ROW */}
              <div className="flex items-center justify-center md:justify-start gap-2.5 mt-3 flex-wrap">
                {showRole && (
                  <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-black bg-yellow-300 font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <Star className="w-3.5 h-3.5 text-black fill-black" />
                    {profileUser.role || "Member"}
                  </span>
                )}
                {showLocation && (
                  <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-black bg-neutral-100 font-black text-xs uppercase tracking-wider text-gray-800 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <MapPin className="w-3.5 h-3.5 text-red-500 stroke-[2.5]" />
                    {locationText}
                  </span>
                )}
                <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-black bg-[#d9ffd6] font-black text-xs uppercase tracking-wider text-emerald-900 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <Calendar className="w-3.5 h-3.5 text-emerald-700 stroke-[2.5]" />
                  Joined {joinedDate}
                </span>
              </div>
            </div>
          </div>

          {/* BIO SECTION */}
          {showBio && (
            <div className="p-5 rounded-3xl border-3 border-black bg-[#fcfcfc] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-start gap-4">
              <div className="p-2.5 rounded-2xl border-2 border-black bg-yellow-200 shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <FileText className="w-5 h-5 text-black stroke-[2.5]" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-black uppercase text-gray-400 block mb-1 tracking-wider">About Me / Bio</span>
                <p className="font-bold text-sm sm:text-base text-gray-900 leading-relaxed whitespace-pre-wrap">
                  {bioText}
                </p>
              </div>
            </div>
          )}

          {/* DETAILS GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* EMAIL */}
            {showEmail && (
              <div className="p-4 sm:p-5 rounded-3xl border-3 border-black bg-[#fcfcfc] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-4">
                <div className="p-2.5 rounded-2xl border-2 border-black bg-blue-200 shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <Mail className="w-5 h-5 text-black stroke-[2.5]" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-black uppercase text-gray-400 block tracking-wider">Email Address</span>
                  <span className="font-black text-sm sm:text-base truncate block text-gray-900">{profileUser.email}</span>
                </div>
              </div>
            )}

            {/* AGE & GENDER */}
            {showAgeGender && (
              <div className="p-4 sm:p-5 rounded-3xl border-3 border-black bg-[#fcfcfc] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-4">
                <div className="p-2.5 rounded-2xl border-2 border-black bg-purple-200 shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <Award className="w-5 h-5 text-black stroke-[2.5]" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-black uppercase text-gray-400 block tracking-wider">Age & Gender</span>
                  <span className="font-black text-sm sm:text-base truncate block text-gray-900">
                    {profileUser.age ? `${profileUser.age} yrs` : "Age n/a"} • {profileUser.gender === "H" ? "Male 👨" : profileUser.gender === "F" ? "Female 👩" : profileUser.gender || "Not specified"}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* STATS & HIGHLIGHTS BANNER */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="p-4 rounded-3xl border-3 border-black bg-yellow-200 text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-center">
              <span className="text-[10px] font-black uppercase text-gray-800 tracking-wider mb-1">Status</span>
              <span className="font-black text-xs sm:text-sm text-black flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping inline-block" /> Online
              </span>
            </div>
            <div className="p-4 rounded-3xl border-3 border-black bg-blue-200 text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-center">
              <span className="text-[10px] font-black uppercase text-gray-800 tracking-wider mb-1">Colly Community</span>
              <span className="font-black text-xs sm:text-sm text-black bg-white px-2.5 py-1 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                Active Member 🌟
              </span>
            </div>
            <div className="p-4 rounded-3xl border-3 border-black bg-emerald-200 text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-center">
              <span className="text-[10px] font-black uppercase text-gray-800 tracking-wider mb-1">Trust Score</span>
              <span className="font-black text-xs sm:text-sm text-black bg-white px-2.5 py-1 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                100% Verified ✨
              </span>
            </div>
          </div>

          {/* ACTIONS / FRIEND REQUEST WORKFLOW */}
          {!isSelf && (
            <div className="pt-4 border-t-3 border-dashed border-black">
              {friendship.status === "FRIENDS" && (
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-full sm:flex-1 h-14 rounded-2xl border-3 border-black bg-emerald-300 text-black font-black text-sm flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <UserCheck className="w-5 h-5 stroke-[3]" />
                    <span>You are Friends 🤝</span>
                  </div>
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
                    className="w-full sm:flex-1 h-14 rounded-2xl border-3 border-black bg-black text-white font-black text-sm flex items-center justify-center gap-2.5 shadow-[4px_4px_0px_0px_#4ade80] hover:shadow-none transition-all cursor-pointer active:translate-x-1 active:translate-y-1"
                  >
                    <MessageCircle className="w-5 h-5 stroke-[2.5]" />
                    <span>Send Direct Message</span>
                  </button>
                </div>
              )}

              {friendship.status === "PENDING_SENT" && (
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-full sm:flex-1 h-14 rounded-2xl border-3 border-black bg-yellow-200 text-black font-black text-sm flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <Clock className="w-5 h-5 stroke-[3]" />
                    <span>Friend Request Pending ⏳</span>
                  </div>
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
                    className="w-full sm:flex-1 h-14 rounded-2xl border-3 border-black bg-black text-white font-black text-sm flex items-center justify-center gap-2.5 shadow-[4px_4px_0px_0px_#4ade80] hover:shadow-none transition-all cursor-pointer active:translate-x-1 active:translate-y-1"
                  >
                    <MessageCircle className="w-5 h-5 stroke-[2.5]" />
                    <span>Send Direct Message</span>
                  </button>
                </div>
              )}

              {friendship.status === "PENDING_RECEIVED" && (
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <button
                    onClick={handleAccept}
                    className="w-full sm:flex-1 h-14 rounded-2xl border-3 border-black bg-[#4ade80] text-black font-black text-sm flex items-center justify-center gap-2.5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all cursor-pointer active:translate-x-1 active:translate-y-1"
                  >
                    <Check className="w-5 h-5 stroke-[3]" />
                    <span>Accept Friend Request</span>
                  </button>
                  <button
                    onClick={handleReject}
                    className="w-full sm:flex-1 h-14 rounded-2xl border-3 border-black bg-red-400 text-black font-black text-sm flex items-center justify-center gap-2.5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all cursor-pointer active:translate-x-1 active:translate-y-1"
                  >
                    <X className="w-5 h-5 stroke-[3]" />
                    <span>Decline Request</span>
                  </button>
                </div>
              )}

              {friendship.status === "NONE" && (
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <button
                    onClick={handleAddFriend}
                    className="w-full sm:flex-1 h-14 rounded-2xl border-3 border-black bg-[#4ade80] text-black font-black text-sm flex items-center justify-center gap-2.5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all cursor-pointer active:translate-x-1 active:translate-y-1"
                  >
                    <UserPlus className="w-5 h-5 stroke-[3]" />
                    <span>Add Friend Request</span>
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
                    className="w-full sm:flex-1 h-14 rounded-2xl border-3 border-black bg-black text-white font-black text-sm flex items-center justify-center gap-2.5 shadow-[4px_4px_0px_0px_#4ade80] hover:shadow-none transition-all cursor-pointer active:translate-x-1 active:translate-y-1"
                  >
                    <MessageCircle className="w-5 h-5 stroke-[2.5]" />
                    <span>Send Direct Message</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {isSelf && (
            <div className="pt-4 border-t-3 border-dashed border-black flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2 bg-yellow-100 border-2 border-black px-4 py-2.5 rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <Sparkles className="w-4 h-4 text-yellow-600 fill-yellow-600" />
                <span className="font-black text-xs uppercase tracking-wider text-black">
                  This is your profile! Manage details & privacy in Settings.
                </span>
              </div>
              <button
                onClick={() => router.push("/profile/FriendsPage")}
                className="h-12 px-6 rounded-2xl border-3 border-black bg-yellow-300 font-black text-xs shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all cursor-pointer flex items-center gap-2 active:translate-x-1 active:translate-y-1"
              >
                <Users className="w-4 h-4 stroke-[2.5]" />
                <span>View My Friends</span>
              </button>
            </div>
          )}
        </div>
      </div>
      <HomeButton />

      <SuccessDialog
        open={successOpen}
        onOpenChange={setSuccessOpen}
        title="Success!"
        description={successMessage}
      />

      <ErrorDialog
        open={errorOpen}
        onOpenChange={setErrorOpen}
        title="Action Failed"
        description={errorMessage}
      />
    </main>
  );
}
