import HomeButton from "@/components/customs/HomeButton";
import FriendsList from "@/features/friends/FriendsList";
import Navbar from "@/features/home/components/Navbar";

export default function FriendsPage() {
  return (
    <main className="min-h-screen w-full bg-[#f8fafc] flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 md:p-8 flex flex-col gap-6">
        <FriendsList />
      </div>
      <HomeButton />
    </main>
  );
}
