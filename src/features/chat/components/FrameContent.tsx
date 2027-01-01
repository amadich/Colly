"use client";

import { ChatMessage } from "../types/chat.types";

interface Props {
  message?: ChatMessage | null;
  isFullscreen?: boolean;
}

export default function FrameContent({ message, isFullscreen = false }: Props) {
  if (!message) {
    return (
      <h1 className="text-5xl font-serif italic text-neutral-800">Frame</h1>
    );
  }

  // Choose display fit dynamically based on layout settings
  const objectFitClass = isFullscreen
    ? "object-contain w-screen h-screen bg-black rounded-0"
    : "w-full h-full object-cover rounded-[30px]";

  switch (message.messageType) {
    case "IMAGE":
      return (
        <img
          src={message.mediaUrl}
          alt="shared"
          className={objectFitClass}
          draggable="false"
        />
      );

    case "VIDEO":
      return (
        <video
          src={message.mediaUrl}
          controls
          className={
            isFullscreen
              ? "w-screen h-screen bg-black"
              : "w-full h-full rounded-[30px]"
          }
        />
      );

    case "AUDIO":
      return (
        <div className="flex flex-col items-center justify-center w-full h-full p-6 bg-yellow-100 rounded-[30px] border-4 border-black">
          <div className="w-16 h-16 rounded-2xl bg-yellow-300 border-3 border-black flex items-center justify-center mb-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            🎵
          </div>
          <p className="font-black text-lg uppercase mb-4 text-center truncate max-w-xs">
            {message.content || "Shared Audio"}
          </p>
          <audio
            src={message.mediaUrl}
            controls
            autoPlay
            className="w-full max-w-md border-3 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
          />
        </div>
      );

    default:
      return (
        <div className="text-center p-4">
          <p className="text-2xl font-bold">{message.content}</p>
        </div>
      );
  }
}
