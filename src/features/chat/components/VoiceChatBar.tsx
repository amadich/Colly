"use client";

import { useEffect, useRef, useState } from "react";
import { useVoiceStore } from "../store/voice.store";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { Mic, MicOff, Headphones, PhoneOff, Radio } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";

type VoiceChatBarProps = {
  roomId: string;
  socketRef: any;
};

export default function VoiceChatBar({ roomId, socketRef }: VoiceChatBarProps) {
  const currentUser = useAuthStore((s) => s.user);
  const {
    isInVoice,
    isMuted,
    isDeafened,
    joinVoice,
    leaveVoice,
    toggleMute,
    toggleDeafen,
    setSpeaking,
    voiceUsers,
    addVoiceUser,
    removeVoiceUser,
    clearVoiceUsers,
  } = useVoiceStore();

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const speakingIntervalRef = useRef<any>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const remoteAudioElementsRef = useRef<Map<string, HTMLAudioElement>>(new Map());

  const cleanupVoice = () => {
    if (currentUser) {
      sendSignal({ type: "LEAVE" });
      removeVoiceUser(currentUser.username);
      setSpeaking(currentUser.username, false);
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (speakingIntervalRef.current) {
      clearInterval(speakingIntervalRef.current);
    }
    peerConnectionsRef.current.forEach((pc) => pc.close());
    peerConnectionsRef.current.clear();
    remoteAudioElementsRef.current.forEach((el) => el.remove());
    remoteAudioElementsRef.current.clear();
  };

  // Handle Mute state
  useEffect(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !isMuted;
      });
    }
  }, [isMuted]);

  // Handle Deafen state
  useEffect(() => {
    remoteAudioElementsRef.current.forEach((audioEl) => {
      audioEl.muted = isDeafened;
    });
  }, [isDeafened]);

  useEffect(() => {
    if (!isInVoice || !currentUser) {
      cleanupVoice();
      return;
    }

    let isMounted = true;
    const initVoice = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        if (!isMounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        mediaStreamRef.current = stream;
        stream.getAudioTracks().forEach((track) => {
          track.enabled = !isMuted;
        });

        addVoiceUser({ username: currentUser.username, avatar: currentUser.avatar || "" });

        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioCtx;
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyserRef.current = analyser;

        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        speakingIntervalRef.current = setInterval(() => {
          if (!analyserRef.current || isMuted || isDeafened) {
            setSpeaking(currentUser.username, false);
            broadcastSpeaking("SILENT");
            return;
          }
          analyserRef.current.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const average = sum / dataArray.length;
          const isSpeakingNow = average > 10;

          setSpeaking(currentUser.username, isSpeakingNow);
          broadcastSpeaking(isSpeakingNow ? "SPEAKING" : "SILENT");
        }, 300);

        // Announce join
        sendSignal({ type: "JOIN", avatar: currentUser.avatar || "" });
      } catch (err) {
        console.error("Microphone access error", err);
      }
    };

    initVoice();

    return () => {
      isMounted = false;
      cleanupVoice();
    };
  }, [isInVoice, isMuted, isDeafened, currentUser, roomId]);

  const broadcastSpeaking = (status: "SPEAKING" | "SILENT") => {
    if (socketRef.current && socketRef.current.connected && currentUser) {
      socketRef.current.publish({
        destination: "/app/voice.speak",
        body: JSON.stringify({
          roomId,
          username: currentUser.username,
          content: status,
          messageType: "TEXT",
        }),
      });
    }
  };

  const sendSignal = (data: any) => {
    if (socketRef.current && socketRef.current.connected && currentUser) {
      socketRef.current.publish({
        destination: "/app/webrtc.signal",
        body: JSON.stringify({
          roomId,
          username: currentUser.username,
          messageType: data.type,
          content: JSON.stringify(data),
        }),
      });
    }
  };

  // Signaling & WebRTC Listener
  useEffect(() => {
    if (!socketRef.current || !socketRef.current.connected || !currentUser) return;

    const voiceSub = socketRef.current.subscribe(`/topic/room/${roomId}/voice`, (msg: any) => {
      try {
        const data = JSON.parse(msg.body);
        if (data.username && data.content && data.username !== currentUser.username) {
          setSpeaking(data.username, data.content === "SPEAKING");
        }
      } catch (e) {}
    });

    const rtcSub = socketRef.current.subscribe(`/topic/room/${roomId}/webrtc`, async (msg: any) => {
      try {
        const data = JSON.parse(msg.body);
        if (data.username === currentUser.username) return;

        const peerId = data.username;
        let payload: any = {};
        try {
          payload = JSON.parse(data.content);
        } catch (e) {}

        if (data.messageType === "JOIN") {
          if (payload.avatar) {
            addVoiceUser({ username: peerId, avatar: payload.avatar });
          }
          if (isInVoice) {
            sendSignal({ type: "WELCOME", avatar: currentUser.avatar, target: peerId });
            let pc = peerConnectionsRef.current.get(peerId);
            if (pc) {
              pc.close();
              peerConnectionsRef.current.delete(peerId);
            }
            pc = createPeerConnection(peerId);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            sendSignal({ type: "OFFER", target: peerId, sdp: pc.localDescription });
          }
        } else if (data.messageType === "WELCOME") {
          if (payload.target === currentUser.username && payload.avatar) {
            addVoiceUser({ username: peerId, avatar: payload.avatar });
          }
        } else if (data.messageType === "LEAVE") {
          removeVoiceUser(peerId);
          setSpeaking(peerId, false);
          const pc = peerConnectionsRef.current.get(peerId);
          if (pc) {
            pc.close();
            peerConnectionsRef.current.delete(peerId);
          }
          const audioEl = remoteAudioElementsRef.current.get(peerId);
          if (audioEl) {
            audioEl.remove();
            remoteAudioElementsRef.current.delete(peerId);
          }
        } else if (data.messageType === "OFFER") {
          if (payload.target === currentUser.username) {
            let pc = peerConnectionsRef.current.get(peerId);
            if (pc) {
              pc.close();
              peerConnectionsRef.current.delete(peerId);
            }
            pc = createPeerConnection(peerId);
            await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            sendSignal({ type: "ANSWER", target: peerId, sdp: pc.localDescription });
          }
        } else if (data.messageType === "ANSWER") {
          const pc = peerConnectionsRef.current.get(peerId);
          if (payload.target === currentUser.username && pc && pc.signalingState === "have-local-offer") {
            await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          }
        } else if (data.messageType === "CANDIDATE") {
          const pc = peerConnectionsRef.current.get(peerId);
          if (payload.target === currentUser.username && payload.candidate && pc) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
            } catch (e) {}
          }
        }
      } catch (e) {}
    });

    return () => {
      voiceSub?.unsubscribe();
      rtcSub?.unsubscribe();
    };
  }, [roomId, socketRef, currentUser, isInVoice, isDeafened, setSpeaking, addVoiceUser, removeVoiceUser]);

  const createPeerConnection = (peerId: string) => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });
    peerConnectionsRef.current.set(peerId, pc);

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, mediaStreamRef.current!);
      });
    }

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        sendSignal({ type: "CANDIDATE", target: peerId, candidate: event.candidate });
      }
    };

    pc.ontrack = (event) => {
      let audioEl = remoteAudioElementsRef.current.get(peerId);
      if (!audioEl) {
        audioEl = document.createElement("audio");
        audioEl.autoplay = true;
        audioEl.muted = isDeafened;
        document.body.appendChild(audioEl);
        remoteAudioElementsRef.current.set(peerId, audioEl);
      }
      if (event.streams && event.streams[0]) {
        audioEl.srcObject = event.streams[0];
      }
    };

    return pc;
  };

  const usersArray = Array.from(voiceUsers.values());

  if (!isInVoice) {
    return (
      <div className="absolute top-6 right-24 z-[100]">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={joinVoice}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border-3 border-black bg-[#5da9ff] font-black text-xs text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-[#4a96ee] transition-colors cursor-pointer"
        >
          <Radio className="w-4 h-4 stroke-[2.5] animate-pulse text-black" />
          <span>Connect Voice</span>
          {usersArray.length > 0 && (
            <div className="flex items-center -space-x-2 ml-1">
              {usersArray.map((u) => (
                <div key={u.username} className="relative w-6 h-6 rounded-full border-2 border-black overflow-hidden bg-white">
                  <Image src={u.avatar} alt={u.username} fill sizes="24px" className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </motion.button>
      </div>
    );
  }

  return (
    <div className="absolute top-6 right-24 z-[100] flex items-center gap-3 bg-white border-3 border-black rounded-2xl p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
      <div className="flex items-center gap-2 px-2 border-r-2 border-neutral-200">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
        <span className="font-black text-xs uppercase italic">Voice Connected</span>
        <div className="flex items-center -space-x-2 ml-1">
          {usersArray.map((u) => {
            const isSpk = useVoiceStore.getState().speakingUsers.has(u.username);
            return (
              <div
                key={u.username}
                className={`relative w-7 h-7 rounded-full border-2 border-black overflow-hidden bg-white transition-all ${
                  isSpk ? "ring-3 ring-green-400 scale-110 shadow-[0_0_10px_rgba(74,222,128,0.9)]" : ""
                }`}
                title={u.username}
              >
                <Image src={u.avatar} alt={u.username} fill sizes="28px" className="object-cover" />
              </div>
            );
          })}
        </div>
      </div>

      <button
        onClick={toggleMute}
        className={`w-9 h-9 rounded-xl border-2 border-black flex items-center justify-center font-black transition-colors cursor-pointer ${
          isMuted ? "bg-red-400 text-black" : "bg-neutral-100 hover:bg-neutral-200 text-black"
        }`}
        title={isMuted ? "Unmute Mic" : "Mute Mic"}
      >
        {isMuted ? <MicOff className="w-4 h-4 stroke-[2.5]" /> : <Mic className="w-4 h-4 stroke-[2.5]" />}
      </button>

      <button
        onClick={toggleDeafen}
        className={`w-9 h-9 rounded-xl border-2 border-black flex items-center justify-center font-black transition-colors cursor-pointer ${
          isDeafened ? "bg-red-400 text-black" : "bg-neutral-100 hover:bg-neutral-200 text-black"
        }`}
        title={isDeafened ? "Undeafen" : "Deafen"}
      >
        <Headphones className="w-4 h-4 stroke-[2.5]" />
      </button>

      <button
        onClick={leaveVoice}
        className="w-9 h-9 rounded-xl border-2 border-black bg-red-500 text-white flex items-center justify-center font-black hover:bg-red-600 transition-colors cursor-pointer"
        title="Disconnect Voice channel"
      >
        <PhoneOff className="w-4 h-4 stroke-[2.5]" />
      </button>
    </div>
  );
}
