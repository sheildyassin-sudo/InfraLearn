'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { validateProfileInput } from '@/lib/validators/validators';

export interface ProfileState {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
  data?: {
    avatarUrl?: string;
  };
}

export async function updateProfile(
  _state: ProfileState | undefined,
  formData: FormData
): Promise<ProfileState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: 'You must be logged in to update your profile.' };
  }

  const full_name = formData.get('full_name') as string;
  const username = formData.get('username') as string;
  const bio = formData.get('bio') as string;
  const country = formData.get('country') as string;
  const gender = formData.get('gender') as string;

  const validationErrors = validateProfileInput({ full_name, username, bio });

  if (validationErrors && Object.keys(validationErrors).length > 0) {
    return { errors: validationErrors as Record<string, string[]> };
  }

  const { data: existingRow } = await supabase
    .from('users')
    .select('id')
    .eq('id', user.id)
    .maybeSingle();

  if (!existingRow) {
    const { error: insertError } = await supabase
      .from('users')
      .insert({
        id: user.id,
        email: user.email,
        full_name: full_name || null,
        username: username || null,
        bio: bio || null,
        country: country || null,
        gender: gender || null,
        updated_at: new Date().toISOString(),
      });

    if (insertError) {
      if (insertError.code === '23505' && insertError.message.includes('username')) {
        return { errors: { username: ['This username is already taken.'] } };
      }
      return { message: insertError.message };
    }
  } else {
    const { error: updateError } = await supabase
      .from('users')
      .update({
        full_name: full_name || null,
        username: username || null,
        bio: bio || null,
        country: country || null,
        gender: gender || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (updateError) {
      if (updateError.code === '23505' && updateError.message.includes('username')) {
        return { errors: { username: ['This username is already taken.'] } };
      }
      return { message: updateError.message };
    }
  }

  revalidatePath('/profile');
  revalidatePath('/dashboard');

  return { success: true, message: 'Profile updated successfully.' };
}

export async function updateAvatarUrl(
  avatarUrl: string | null
): Promise<ProfileState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: 'You must be logged in.' };
  }

  const { error } = await supabase
    .from('users')
    .update({
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id);

  if (error) {
    return { message: error.message };
  }

  revalidatePath('/profile');
  revalidatePath('/dashboard');

  return {
    success: true,
    data: { avatarUrl: avatarUrl ?? undefined },
  };
}

export async function deleteAvatarAction(): Promise<ProfileState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: 'You must be logged in.' };
  }

  const { error: profileError } = await supabase
    .from('users')
    .update({
      avatar_url: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id);

  if (profileError) {
    return { message: profileError.message };
  }

  revalidatePath('/profile');
  revalidatePath('/dashboard');

  return { success: true, message: 'Avatar deleted.' };
}
