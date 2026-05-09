"use server";

import { createClient } from "@/lib/supabase/server";

export interface ProfileState {
  errors?: {
    full_name?: string[];
    username?: string[];
    bio?: string[];
  };
  message?: string;
  success?: boolean;
  data?: {
    avatarUrl?: string;
  };
}

function validateProfileInput(
  full_name: string,
  username: string,
  bio: string,
): ProfileState["errors"] {
  const errors: ProfileState["errors"] = {};

  if (full_name && full_name.length > 100) {
    errors.full_name = ["Name must be 100 characters or fewer."];
  }

  if (username) {
    if (username.length < 3) {
      errors.username = ["Username must be at least 3 characters."];
    } else if (username.length > 30) {
      errors.username = ["Username must be 30 characters or fewer."];
    } else if (!/^[a-z0-9_]+$/.test(username)) {
      errors.username = [
        "Username can only contain lowercase letters, numbers, and underscores.",
      ];
    }
  }

  if (bio && bio.length > 200) {
    errors.bio = ["Bio must be 200 characters or fewer."];
  }

  return errors;
}

export async function updateProfile(
  _state: ProfileState | undefined,
  formData: FormData,
): Promise<ProfileState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: "You must be logged in to update your profile." };
  }

  const full_name = formData.get("full_name") as string;
  const username = formData.get("username") as string;
  const bio = formData.get("bio") as string;
  const country = formData.get("country") as string;
  const gender = formData.get("gender") as string;

  const errors = validateProfileInput(full_name, username, bio);

  if (errors && Object.keys(errors).length > 0) {
    return { errors };
  }

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: full_name || null,
    username: username || null,
    bio: bio || null,
    country: country || null,
    gender: gender || null,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    if (error.code === "23505" && error.message.includes("username")) {
      return {
        errors: { username: ["This username is already taken."] },
      };
    }
    return { message: error.message };
  }

  return { success: true, message: "Profile updated successfully." };
}

export async function uploadAvatar(
  _state: ProfileState | undefined,
  formData: FormData,
): Promise<ProfileState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: "You must be logged in." };
  }

  const file = formData.get("avatar") as File | null;

  if (!file) {
    return { message: "No file selected." };
  }

  if (file.size > 2 * 1024 * 1024) {
    return { message: "File must be smaller than 2MB." };
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return { message: "Only JPEG, PNG, and WebP images are allowed." };
  }

  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${user.id}/avatar.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(path, file, { upsert: true });

  if (uploadError) {
    return { message: uploadError.message };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("avatars").getPublicUrl(path);

  const url = `${publicUrl}?t=${Date.now()}`;

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: user.id,
    avatar_url: url,
    updated_at: new Date().toISOString(),
  });

  if (profileError) {
    return { message: profileError.message };
  }

  return { success: true, message: "Avatar updated.", data: { avatarUrl: url } };
}
