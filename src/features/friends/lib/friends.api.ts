import { apiFetch } from "@/lib/api";

export type FriendshipStatus = {
  status: "SELF" | "FRIENDS" | "PENDING_SENT" | "PENDING_RECEIVED" | "NONE";
  requestId?: string;
};

export async function getFriendshipStatus(targetId: string) {
  return apiFetch<FriendshipStatus>(`/friends/status/${targetId}`);
}

export async function sendFriendRequest(receiverId: string) {
  return apiFetch<void>(`/friends/request/${receiverId}`, {
    method: "POST",
  });
}

export async function acceptFriendRequest(requestId: string) {
  return apiFetch<void>(`/friends/accept/${requestId}`, {
    method: "PUT",
  });
}

export async function rejectFriendRequest(requestId: string) {
  return apiFetch<void>(`/friends/reject/${requestId}`, {
    method: "PUT",
  });
}
