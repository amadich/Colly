"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import {
  Camera,
  User,
  Mail,
  Lock,
  MapPin,
  FileText,
  Eye,
  EyeOff,
} from "@mynaui/icons-react";

import { useAuthStore } from "@/features/auth/store/auth.store";

import { uploadFile } from "@/features/chat/lib/upload";
import { authService } from "@/features/auth/services/auth.service";

// Extended profile shape used by this component.
// This avoids accessing properties missing from the existing User type.
type SettingsUser = {
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  avatar?: string;
  age?: number | string;
  gender?: string;
  bio?: string;
  location?: string;
  showEmail?: boolean;
  showAgeGender?: boolean;
  showRole?: boolean;
  showBio?: boolean;
  showLocation?: boolean;
};

export default function SettingUser() {
  const user = useAuthStore(
    (state) => state.user
  ) as SettingsUser | null;

  const setUser = useAuthStore((state) => state.setUser);

  // Profile information
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [age, setAge] = useState(user?.age ?? "");
  const [gender, setGender] = useState(user?.gender ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [location, setLocation] = useState(user?.location ?? "");

  // Privacy settings
  const [showEmail, setShowEmail] = useState(user?.showEmail ?? true);
  const [showAgeGender, setShowAgeGender] = useState(
    user?.showAgeGender ?? true
  );
  const [showRole, setShowRole] = useState(user?.showRole ?? true);
  const [showBio, setShowBio] = useState(user?.showBio ?? true);
  const [showLocation, setShowLocation] = useState(
    user?.showLocation ?? true
  );

  // Password settings
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Avatar upload
  const handleAvatarUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      const uploaded = await uploadFile(file, "avatars");

      const updatedUser = await authService.updateAvatar(uploaded.url);

      setUser(updatedUser);
    } catch (error) {
      console.error("Avatar upload failed:", error);
      alert("Failed to upload avatar");
    } finally {
      e.target.value = "";
    }
  };

  // Save profile
  const handleSave = async () => {
    try {
      if (newPassword && newPassword !== confirmPassword) {
        alert("Passwords do not match");
        return;
      }

      const updatedUser = await authService.updateProfile({
        firstName,
        lastName,
        username,
        email,
        age: age === "" ? undefined : Number(age),
        gender,
        bio,
        location,
        showEmail,
        showAgeGender,
        showRole,
        showBio,
        showLocation,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      });

      setUser(updatedUser);

      window.location.href = "/";
    } catch (error) {
      console.error("Profile update failed:", error);
      alert("Failed to update profile");
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="w-full justify-start font-normal"
        >
          Settings
        </Button>
      </DialogTrigger>

      <DialogContent className="bg-muted max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
        <DialogTitle className="text-xl font-semibold">
          Account Settings
        </DialogTitle>

        <DialogDescription className="text-muted-foreground text-sm">
          Manage your account information, profile details,
          privacy preferences, and password.
        </DialogDescription>

        <div className="space-y-6">

          {/* PROFILE */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="size-20">
                <AvatarImage src={user?.avatar || ""} />

                <AvatarFallback className="text-lg">
                  {user?.firstName?.charAt(0)}
                  {user?.lastName?.charAt(0)}
                </AvatarFallback>
              </Avatar>

              <label
                htmlFor="avatar"
                className="bg-primary text-primary-foreground absolute -right-1 -bottom-1 flex size-8 cursor-pointer items-center justify-center rounded-full"
              >
                <Camera className="size-4" />

                <Input
                  type="file"
                  id="avatar"
                  className="hidden"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                />
              </label>
            </div>

            <div>
              <h3 className="text-lg font-medium">
                {user?.firstName} {user?.lastName}
              </h3>

              <p className="text-muted-foreground text-sm">
                @{user?.username}
              </p>
            </div>
          </div>

          {/* FORM */}
          <div className="grid gap-5 md:grid-cols-2">

            {/* FIRST NAME */}
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>

              <div className="relative">
                <User className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />

                <Input
                  id="firstName"
                  className="pl-9"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                />
              </div>
            </div>

            {/* LAST NAME */}
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>

              <div className="relative">
                <User className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />

                <Input
                  id="lastName"
                  className="pl-9"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                />
              </div>
            </div>

            {/* USERNAME */}
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>

              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
              />
            </div>

            {/* EMAIL */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>

              <div className="relative">
                <Mail className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />

                <Input
                  type="email"
                  id="email"
                  className="pl-9"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                />
              </div>
            </div>

            {/* AGE */}
            <div className="space-y-2">
              <Label htmlFor="age">Age</Label>

              <Input
                type="number"
                id="age"
                value={age}
                onChange={(e) =>
                  setAge(
                    e.target.value === ""
                      ? ""
                      : Number(e.target.value)
                  )
                }
                placeholder="Your age"
              />
            </div>

            {/* GENDER */}
            <div className="space-y-2">
              <Label>Gender</Label>

              <Select
                value={gender}
                onValueChange={setGender}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="H">Male</SelectItem>
                  <SelectItem value="F">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* LOCATION */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="location">Location</Label>

              <div className="relative">
                <MapPin className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />

                <Input
                  id="location"
                  className="pl-9"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Paris, France"
                />
              </div>
            </div>

            {/* BIO */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="bio">About Me / Bio</Label>

              <div className="relative">
                <FileText className="text-muted-foreground absolute top-3 left-3 size-4" />

                <textarea
                  id="bio"
                  className="w-full pl-9 pr-3 py-2 border rounded-md text-sm bg-background min-h-20 focus:outline-none focus:ring-2 focus:ring-ring"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Write something about yourself..."
                />
              </div>
            </div>
          </div>

          {/* PRIVACY PREFERENCES */}
          <div className="space-y-4 rounded-xl border p-4">
            <h4 className="font-medium">
              Profile Privacy Settings (Show / Hide Details)
            </h4>

            <p className="text-xs text-muted-foreground">
              Choose what information is visible to other users
              on your profile page.
            </p>

            <div className="grid gap-3 md:grid-cols-2">
              {[
                {
                  label: "Show Email",
                  value: showEmail,
                  setter: setShowEmail,
                },
                {
                  label: "Show Age & Gender",
                  value: showAgeGender,
                  setter: setShowAgeGender,
                },
                {
                  label: "Show Role",
                  value: showRole,
                  setter: setShowRole,
                },
                {
                  label: "Show Bio",
                  value: showBio,
                  setter: setShowBio,
                },
                {
                  label: "Show Location",
                  value: showLocation,
                  setter: setShowLocation,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  onClick={() => item.setter(!item.value)}
                  className="flex items-center justify-between p-2.5 rounded-lg border bg-background cursor-pointer hover:bg-muted/50"
                >
                  <span className="text-xs font-medium">
                    {item.label}
                  </span>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2"
                  >
                    {item.value ? (
                      <Eye className="size-4 text-emerald-600" />
                    ) : (
                      <EyeOff className="size-4 text-muted-foreground" />
                    )}

                    <span className="ml-1.5 text-xs">
                      {item.value ? "Visible" : "Hidden"}
                    </span>
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* PASSWORD */}
          <div className="space-y-4 rounded-xl border p-4">
            <div className="flex items-center gap-2">
              <Lock className="size-4" />

              <h4 className="font-medium">
                Change Password
              </h4>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <Input
                type="password"
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) =>
                  setCurrentPassword(e.target.value)
                }
              />

              <Input
                type="password"
                placeholder="New password"
                value={newPassword}
                onChange={(e) =>
                  setNewPassword(e.target.value)
                }
              />

              <Input
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
              />
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex justify-end gap-3">
            <Button variant="outline" type="button">
              Cancel
            </Button>

            <Button
              type="button"
              onClick={handleSave}
            >
              Save Changes
            </Button>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
}
