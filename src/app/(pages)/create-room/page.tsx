"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Lock,
  Users,
  Sparkles,
  ArrowRight,
  House,
  Globe,
  BookOpen,
  Gamepad2,
  Code2,
  Coffee,
  CheckCircle2,
  ShieldAlert,
  Terminal,
  Radio,
  Crown,
} from "lucide-react";
import UserSelector from "@/features/user/components/UserSelector";
import { User } from "@/features/user/types/user.types";
import { motion, AnimatePresence } from "framer-motion";

const ROOM_TEMPLATES = [
  {
    id: "dev",
    name: "Coding Dojo",
    description: "Discuss algorithms, code reviews & system architecture.",
    tag: "development",
    isPrivate: false,
    maxMembers: 50,
    icon: Code2,
    color: "bg-[#d9ffd6]",
  },
  {
    id: "gaming",
    name: "Gaming Hub",
    description: "Find teammates, talk strategy and coordinate game nights.",
    tag: "gaming",
    isPrivate: false,
    maxMembers: 100,
    icon: Gamepad2,
    color: "bg-[#5da9ff]",
  },
  {
    id: "study",
    name: "Study Jam",
    description: "Quiet focus, homework assistance, and exam preparation.",
    tag: "education",
    isPrivate: false,
    maxMembers: 30,
    icon: BookOpen,
    color: "bg-yellow-300",
  },
  {
    id: "chill",
    name: "Chill Lounge",
    description: "General hangout, casual conversations, and music sharing.",
    tag: "social",
    isPrivate: false,
    maxMembers: 150,
    icon: Coffee,
    color: "bg-pink-300",
  },
];

const CATEGORY_TAGS = [
  "general",
  "development",
  "gaming",
  "study",
  "design",
  "music",
  "anime",
  "tech",
];

export default function CreateRoomPage() {
  const router = useRouter();
  const [roomName, setRoomName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTag, setSelectedTag] = useState("general");
  const [isPrivate, setIsPrivate] = useState(false);
  const [maxMembers, setMaxMembers] = useState(50);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);

  const applyTemplate = (template: (typeof ROOM_TEMPLATES)[0]) => {
    setRoomName(template.name);
    setDescription(template.description);
    setSelectedTag(template.tag);
    setIsPrivate(template.isPrivate);
    setMaxMembers(template.maxMembers);
    setActiveTemplate(template.id);
  };

  const handleCreateRoom = async () => {
    if (!roomName.trim()) {
      setError("Please provide a valid room name.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rooms`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: roomName,
            description: description || `Welcome to ${roomName}!`,
            isPrivate,
            maxMembers,
            memberIds: selectedUsers.map((user) => user.id),
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to create room. Please try again.");
      }

      const room = await response.json();
      router.push(`/chat/${room.id}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to create room");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="h-screen w-screen overflow-hidden flex flex-col md:flex-row bg-[#f8fafc]">
      {/* LEFT SIDE: CREATION FORM (Scrollable White Notebook Panel) */}
      <section className="w-full md:w-[48%] h-full flex flex-col border-r-4 border-black bg-white relative z-10 shadow-[8px_0px_24px_rgba(0,0,0,0.06)]">
        {/* Subtle notebook backdrop dots */}
        <div className="absolute inset-0 pointer-events-none opacity-5 bg-[radial-gradient(#000_1px,transparent_1px)] bg-size-[16px_16px]" />

        {/* Scrollable Container Form Wrapper */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar relative z-10 flex flex-col justify-between">
          <div>
            {/* HEADER SECTION */}
            <div className="mb-6 border-b-4 border-dashed border-black pb-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#d9ffd6] border-4 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] shrink-0">
                  <Sparkles className="w-7 h-7 text-black stroke-[2.5]" />
                </div>
                <div>
                  <h1 className="text-3xl font-black text-black uppercase tracking-tight italic">
                    Create Room
                  </h1>
                  <p className="text-neutral-500 font-bold text-xs mt-0.5">
                    Launch a new secure conversation hub & academy channel
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05, rotate: 3 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push("/rooms")}
                className="hidden sm:flex px-4 py-2 bg-yellow-300 border-3 border-black rounded-xl font-black text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] items-center gap-1.5 cursor-pointer"
              >
                <span>Browse All</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-3" />
              </motion.button>
            </div>

            {/* ERROR BANNER */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-6 p-4 rounded-2xl border-4 border-black bg-red-100 flex items-center gap-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                >
                  <ShieldAlert className="w-6 h-6 text-red-600 shrink-0" />
                  <span className="font-bold text-sm text-red-900">
                    {error}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* CREATION FORM BODY */}
            <div className="flex flex-col gap-6">
              {/* SECTION 1: QUICK TEMPLATES */}
              <div>
                <label className="block mb-2 text-sm font-black uppercase tracking-wider text-neutral-400">
                  Quick Templates
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ROOM_TEMPLATES.map((tmpl) => {
                    const IconComponent = tmpl.icon;
                    const isSelected = activeTemplate === tmpl.id;
                    return (
                      <button
                        key={tmpl.id}
                        type="button"
                        onClick={() => applyTemplate(tmpl)}
                        className={`border-3 border-black rounded-2xl p-3 flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none ${
                          isSelected ? "bg-black text-white" : `${tmpl.color} text-black`
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl border-2 border-black flex items-center justify-center ${
                            isSelected ? "bg-white text-black" : "bg-white text-black"
                          }`}
                        >
                          <IconComponent className="w-4 h-4 stroke-[2.5]" />
                        </div>
                        <span className="font-black text-xs tracking-tight">
                          {tmpl.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SECTION 2: ROOM NAME & TAG */}
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-base font-black text-black">
                      Room Name *
                    </label>
                    <span className="text-xs font-bold text-neutral-400">
                      {roomName.length}/50
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={50}
                    placeholder="e.g. Next.js Masters & Hackers"
                    value={roomName}
                    onChange={(e) => {
                      setRoomName(e.target.value);
                      setActiveTemplate(null);
                    }}
                    className="w-full h-14 rounded-2xl border-4 border-black px-5 text-lg font-bold bg-[#fcfcfc] text-black placeholder-neutral-400 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:outline-none focus:bg-white focus:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all"
                  />
                </div>

                {/* CATEGORY TAGS */}
                <div>
                  <label className="block mb-2 text-xs font-black uppercase tracking-wider text-neutral-400">
                    Category Tag
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORY_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(tag)}
                        className={`px-3 py-1.5 rounded-xl border-2 border-black font-black text-xs uppercase tracking-wide cursor-pointer transition-all ${
                          selectedTag === tag
                            ? "bg-black text-white shadow-[2px_2px_0px_0px_#4ade80]"
                            : "bg-[#f5f5f5] text-neutral-700 hover:bg-white"
                        }`}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-base font-black text-black">
                      Description
                    </label>
                    <span className="text-xs font-bold text-neutral-400">
                      {description.length}/200
                    </span>
                  </div>
                  <textarea
                    maxLength={200}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What will people discuss, build, or learn in this room?"
                    className="w-full min-h-24 rounded-2xl border-4 border-black px-5 py-3 text-base font-bold resize-none bg-[#fcfcfc] text-black placeholder-neutral-400 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:outline-none focus:bg-white focus:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all"
                  />
                </div>
              </div>

              {/* SECTION 3: METADATA TOGGLES & CAPACITY */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* TOGGLE: VISIBILITY PRIVACY LOCK STATUS */}
                <button
                  type="button"
                  onClick={() => setIsPrivate(!isPrivate)}
                  className={`border-4 border-black rounded-3xl p-4 text-left shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none ${
                    isPrivate ? "bg-yellow-300" : "bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {isPrivate ? (
                        <Lock className="w-5 h-5 stroke-[2.5] text-black" />
                      ) : (
                        <Globe className="w-5 h-5 stroke-[2.5] text-black" />
                      )}
                      <span className="text-lg font-black text-black">
                        {isPrivate ? "Private Room" : "Public Room"}
                      </span>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full border-2 border-black flex items-center justify-center ${
                        isPrivate ? "bg-black text-white" : "bg-white"
                      }`}
                    >
                      {isPrivate && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                  </div>
                  <p className="text-neutral-600 font-bold text-xs leading-tight">
                    {isPrivate
                      ? "Only invited members can discover and join."
                      : "Anyone on the academy platform can join freely."}
                  </p>
                </button>

                {/* CAPACITY SLIDER / INPUT */}
                <div className="border-4 border-black rounded-3xl p-4 bg-[#d9ffd6] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 stroke-[2.5] text-black" />
                      <span className="text-lg font-black text-black">
                        Max Capacity
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full border-2 border-black bg-white font-black text-xs">
                      {maxMembers} max
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {[10, 25, 50, 100, 250].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setMaxMembers(num)}
                        className={`flex-1 py-1 rounded-lg border-2 border-black font-black text-xs cursor-pointer transition-all ${
                          maxMembers === num
                            ? "bg-black text-white shadow-[2px_2px_0px_0px_#4ade80]"
                            : "bg-white text-black hover:bg-neutral-100"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* SECTION 4: INTEGRATED USER SELECTOR INJECT COMPONENT */}
              <div className="border-4 border-black rounded-3xl p-4 bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <UserSelector
                  selectedUsers={selectedUsers}
                  setSelectedUsers={setSelectedUsers}
                />
              </div>
            </div>
          </div>

          {/* ACTION SUBMIT BUTTON BAR */}
          <div className="mt-8 pt-4 border-t-4 border-dashed border-black">
            <button
              onClick={handleCreateRoom}
              disabled={loading || !roomName.trim()}
              className="w-full h-16 rounded-2xl border-4 border-black bg-black text-white text-lg font-black flex items-center justify-center gap-3 shadow-[6px_6px_0px_0px_#4ade80] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <Terminal className="w-6 h-6 stroke-[2.5]" />
              <span>{loading ? "Initializing Terminal..." : "Initialize Room & Launch"}</span>
              <ArrowRight className="w-6 h-6 stroke-3" />
            </button>
          </div>
        </div>
      </section>

      {/* RIGHT SIDE: LIVE ROOM PREVIEW CARD & HERO ARTWORK */}
      <section className="hidden md:flex flex-1 h-full relative bg-[#5da9ff] flex-col items-center justify-center p-8 overflow-hidden">
        {/* Background Graphic Image */}
        <Image
          src="/assets/images/bg_room.webp"
          alt="Room Background"
          fill
          priority
          sizes="58vw"
          className="object-cover mix-blend-multiply opacity-75 pointer-events-none"
        />

        {/* Floating Accent Design Elements to mimic the UI screenshot */}
        <div className="absolute top-8 right-8 flex gap-4 z-20">
          {/* HOME BUTTON */}
          <motion.button
            whileHover={{ scale: 1.1, rotate: -5 }}
            whileTap={{ scale: 0.9 }}
            className="w-14 h-14 bg-[#ffeb3b] border-4 border-black rounded-full flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
            onClick={() => router.push("/")}
          >
            <House size={28} strokeWidth={3} />
          </motion.button>
        </div>

        {/* LIVE PREVIEW CONTAINER */}
        <div className="relative z-20 w-full max-w-md">
          <div className="mb-4 flex items-center justify-between">
            <div className="px-4 py-1.5 rounded-full border-3 border-black bg-[#ffeb3b] text-black font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
              <Radio className="w-4 h-4 stroke-[2.5]" />
              <span>Live Room Preview</span>
            </div>
            <span className="text-white font-black text-xs drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              As seen in Active Rooms
            </span>
          </div>

          <div className="bg-white border-4 border-black rounded-[32px] p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-4">
            {/* TOP HEADER BLOCK */}
            <div className="flex items-start gap-4">
              <div
                className={`w-14 h-14 min-w-14 rounded-2xl border-4 border-black flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] ${
                  isPrivate ? "bg-yellow-300" : "bg-[#d9ffd6]"
                }`}
              >
                {isPrivate ? (
                  <Lock className="w-6 h-6 stroke-[2.5]" />
                ) : (
                  <Globe className="w-6 h-6 stroke-[2.5]" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md border-2 border-black bg-black text-white font-black text-[10px] uppercase tracking-wider">
                    #{selectedTag}
                  </span>
                  <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                    Ready
                  </span>
                </div>
                <h3 className="text-2xl font-black truncate leading-tight mt-1">
                  {roomName.trim() || "My New Terminal Room"}
                </h3>
              </div>
            </div>

            {/* DESCRIPTION */}
            <p className="text-gray-600 text-sm font-medium line-clamp-3 bg-neutral-50 p-3 rounded-2xl border-2 border-black/10">
              {description.trim() ||
                "Discuss projects, code, exams, and collaborate in real-time with your peers..."}
            </p>

            {/* MEMBERS PREVIEW */}
            <div className="bg-[#fcfcfc] border-2 border-black rounded-2xl p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="font-black text-[11px] uppercase tracking-wider text-gray-400">
                  Invited Members ({selectedUsers.length + 1})
                </span>
                <span className="px-2 py-0.5 rounded-full border-2 border-black bg-white text-xs font-black">
                  Cap: {maxMembers}
                </span>
              </div>

              <div className="flex items-center flex-wrap gap-2">
                {/* Creator (You) */}
                <div className="relative group">
                  <div className="w-9 h-9 rounded-xl overflow-hidden border-2 border-black bg-[#d9ffd6] flex items-center justify-center font-black text-xs" title="Room Owner">
                    <Crown className="w-4 h-4 text-black stroke-[2.5]" />
                  </div>
                </div>

                {selectedUsers.map((user) => (
                  <div key={user.id} className="relative group">
                    <div className="relative w-9 h-9 rounded-xl overflow-hidden border-2 border-black bg-[#5da9ff]">
                      <Image
                        src={user.avatar || "/assets/icons/avatar-homme.jpg"}
                        alt={user.username}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </div>
                  </div>
                ))}

                {selectedUsers.length === 0 && (
                  <span className="text-xs text-neutral-400 font-bold italic">
                    + Add team members above
                  </span>
                )}
              </div>
            </div>

            {/* PREVIEW FOOTER */}
            <div className="flex items-center justify-between pt-2 border-t-2 border-dashed border-gray-200">
              <div className="flex items-center gap-1.5 text-gray-500 font-bold text-xs">
                <Users className="w-4 h-4" />
                <span>Max Capacity: {maxMembers}</span>
              </div>

              <div className="h-10 px-6 rounded-xl border-3 border-black bg-black text-white flex items-center gap-2 font-black text-xs shadow-[3px_3px_0px_0px_#4ade80]">
                <span>Join Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
