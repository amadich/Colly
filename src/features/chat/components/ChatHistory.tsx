"use client";

import { useEffect, useRef, useState } from "react";
import { ChatMessage } from "../types/chat.types";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  MessageSquare,
  X,
  MoreVertical,
  Trash2,
  Copy,
  RotateCw,
  Info,
  Check,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  messages: ChatMessage[];
  currentFrame?: (message: ChatMessage) => void;
  currentUsername?: string;
  onDeleteMessage?: (messageId: string) => void;
  onResendMessage?: (content: string, messageType: string, mediaUrl?: string) => void;
}

export default function ChatHistory({
  messages,
  currentFrame,
  currentUsername,
  onDeleteMessage,
  onResendMessage,
}: Props) {
  const [isOpen, setIsOpen] = useState(true);
  const [infoModalMessage, setInfoModalMessage] = useState<ChatMessage | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollTo({
        top: bottomRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isOpen]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed top-6 right-6 z-50 flex flex-col items-end">
      {/* TOGGLE BUTTON (The Trigger) */}
      <motion.button
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="
          mb-4
          w-14 h-14
          bg-[#ffeb3b]
          border-4 border-black
          rounded-full
          flex items-center justify-center
          shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
          z-[60]
          cursor-pointer
        "
      >
        {isOpen ? (
          <X size={28} strokeWidth={3} />
        ) : (
          <MessageSquare size={28} strokeWidth={3} />
        )}
      </motion.button>

      {/* ANIMATED HISTORY PANEL */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: -20, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.8, y: -20, filter: "blur(10px)" }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 20,
            }}
            className="
              w-[90vw]
              max-w-md
              max-h-[75vh]
              overflow-y-auto
              bg-white
              border-4
              border-black
              rounded-[28px]
              shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]
              p-4
              sm:p-6
              origin-top-right
              custom-scrollbar
            "
            ref={bottomRef}
          >
            {/* HEADER */}
            <div className="mb-4 sticky top-0 bg-white pb-3 z-10 flex items-center justify-between border-b-3 border-dashed border-black">
              <div>
                <h2 className="text-xl sm:text-2xl font-black italic uppercase tracking-tight">
                  Chat History
                </h2>
                <p className="text-gray-500 font-bold uppercase text-[10px] tracking-wider">
                  {messages.length} Room Messages
                </p>
              </div>
            </div>

            {/* MESSAGES LIST */}
            <div className="flex flex-col gap-3.5">
              {messages.map((message) => {
                const isMedia = message.messageType !== "TEXT";
                const isOwnMessage =
                  currentUsername && message.username === currentUsername;

                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => currentFrame?.(message)}
                    className={`
                      border-3
                      border-black
                      rounded-2xl
                      p-3.5
                      sm:p-4
                      cursor-pointer
                      transition-all
                      hover:-translate-y-0.5
                      shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
                      active:shadow-none
                      active:translate-x-0.5
                      active:translate-y-0.5
                      relative
                      group
                      ${isMedia ? "bg-[#d9ffd6]" : "bg-[#fcfcfc]"}
                    `}
                  >
                    {/* MESSAGE TOP WITH AVATAR */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl border-2 border-black overflow-hidden bg-[#5da9ff] shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                          {message.avatar ? (
                            <Image
                              src={message.avatar}
                              alt={message.username || "User"}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-black text-xs">
                              {message.firstName?.[0] || "?"}
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="font-black text-xs sm:text-sm truncate">
                              {message.firstName} {message.lastName}
                            </h3>
                            {isOwnMessage && (
                              <span className="px-1.5 py-0.5 rounded border border-black bg-black text-white text-[9px] font-black uppercase">
                                You
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-bold text-gray-400 block truncate">
                            @{message.username}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[9px] font-bold text-gray-500 bg-black/5 px-2 py-0.5 rounded-full">
                          {new Date(message.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>

                        {/* 3-DOT MORE ACTIONS DROPDOWN MENU */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              onClick={(e) => e.stopPropagation()}
                              className="p-1 rounded-lg border border-black bg-white hover:bg-gray-100 transition-colors cursor-pointer"
                              title="Message Actions"
                            >
                              <MoreVertical size={13} strokeWidth={2.5} />
                            </button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent
                            side="bottom"
                            align="end"
                            className="border-3 border-black rounded-2xl bg-white p-2 min-w-44 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-[100]"
                          >
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                setInfoModalMessage(message);
                              }}
                              className="rounded-xl cursor-pointer font-bold text-xs flex items-center gap-2 py-2 hover:bg-gray-100"
                            >
                              <Info size={14} />
                              <span>Message Info</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopy(message.id, message.content || message.mediaUrl || "");
                              }}
                              className="rounded-xl cursor-pointer font-bold text-xs flex items-center gap-2 py-2 hover:bg-gray-100"
                            >
                              {copiedId === message.id ? (
                                <Check size={14} className="text-emerald-600" />
                              ) : (
                                <Copy size={14} />
                              )}
                              <span>{copiedId === message.id ? "Copied!" : "Copy Text"}</span>
                            </DropdownMenuItem>

                            {onResendMessage && (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onResendMessage(
                                    message.content,
                                    message.messageType,
                                    message.mediaUrl,
                                  );
                                }}
                                className="rounded-xl cursor-pointer font-bold text-xs flex items-center gap-2 py-2 hover:bg-gray-100"
                              >
                                <RotateCw size={14} />
                                <span>Resend Message</span>
                              </DropdownMenuItem>
                            )}

                            {isOwnMessage && onDeleteMessage && (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (confirm("Delete this message?")) {
                                    onDeleteMessage(message.id);
                                  }
                                }}
                                className="rounded-xl cursor-pointer font-bold text-xs text-red-600 flex items-center gap-2 py-2 hover:bg-red-50"
                              >
                                <Trash2 size={14} />
                                <span>Delete Message</span>
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    {/* DYNAMIC CONTENT */}
                    <div className="text-xs sm:text-sm pl-11 sm:pl-12">
                      {message.messageType === "TEXT" && (
                        <p className="text-gray-900 break-words font-medium whitespace-pre-wrap leading-relaxed">
                          {message.content}
                        </p>
                      )}

                      {message.messageType === "IMAGE" && (
                        <div>
                          <div className="relative w-full h-36 rounded-xl border-2 border-black overflow-hidden mb-2 bg-neutral-100">
                            <Image
                              src={message.mediaUrl || ""}
                              alt="shared"
                              fill
                              className="object-cover"
                            />
                          </div>
                          {message.content && (
                            <p className="font-bold italic text-xs">{message.content}</p>
                          )}
                        </div>
                      )}

                      {message.messageType === "VIDEO" && (
                        <div>
                          <video
                            src={message.mediaUrl}
                            className="rounded-xl border-2 border-black mb-2 w-full max-h-40 object-cover"
                            controls
                          />
                          <p className="font-bold text-xs">Video Shared</p>
                        </div>
                      )}

                      {message.messageType === "LINK" && (
                        <div className="space-y-1 bg-white p-2.5 rounded-xl border-2 border-black/10">
                          {message.content && (
                            <p className="font-medium">{message.content}</p>
                          )}
                          <a
                            href={message.mediaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="font-black text-blue-600 underline break-all text-xs block hover:text-blue-800"
                          >
                            {message.mediaUrl}
                          </a>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {messages.length === 0 && (
                <div className="border-3 border-dashed border-black rounded-2xl py-10 text-center text-gray-400 font-black uppercase text-xs">
                  No messages in this room yet...
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MESSAGE INFO DETAILS MODAL */}
      {infoModalMessage && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-sm bg-white rounded-3xl border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-3 border-b-3 border-dashed border-black">
              <h3 className="font-black text-lg italic uppercase">
                Message Details
              </h3>
              <button
                onClick={() => setInfoModalMessage(null)}
                className="w-8 h-8 rounded-lg border-2 border-black bg-neutral-100 flex items-center justify-center font-black cursor-pointer hover:bg-neutral-200"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-2.5 text-xs font-bold">
              <div className="p-2.5 rounded-xl border-2 border-black bg-[#f7f7f7]">
                <span className="text-[10px] uppercase text-gray-400 block mb-0.5">
                  Sender
                </span>
                <p className="text-black text-sm">
                  {infoModalMessage.firstName} {infoModalMessage.lastName} (@{infoModalMessage.username})
                </p>
              </div>

              <div className="p-2.5 rounded-xl border-2 border-black bg-[#f7f7f7]">
                <span className="text-[10px] uppercase text-gray-400 block mb-0.5">
                  Timestamp
                </span>
                <p className="text-black">
                  {new Date(infoModalMessage.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="p-2.5 rounded-xl border-2 border-black bg-[#f7f7f7]">
                <span className="text-[10px] uppercase text-gray-400 block mb-0.5">
                  Message Type
                </span>
                <p className="text-black uppercase">
                  {infoModalMessage.messageType}
                </p>
              </div>

              <div className="p-2.5 rounded-xl border-2 border-black bg-[#f7f7f7]">
                <span className="text-[10px] uppercase text-gray-400 block mb-0.5">
                  Message ID
                </span>
                <p className="text-black font-mono text-[10px] truncate">
                  {infoModalMessage.id}
                </p>
              </div>
            </div>

            <button
              onClick={() => setInfoModalMessage(null)}
              className="w-full h-11 rounded-xl border-3 border-black bg-black text-white font-black text-xs shadow-[3px_3px_0px_0px_#4ade80] hover:shadow-none transition-all cursor-pointer mt-1"
            >
              Close
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
