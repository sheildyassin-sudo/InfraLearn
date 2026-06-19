'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { validateEmail, validatePassword } from '@/lib/validators/validators';

export interface AuthState {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
  redirectTo?: string;
}

export async function signup(
  _state: AuthState | undefined,
  formData: FormData
): Promise<AuthState> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  const emailError = validateEmail(email);
  if (emailError) {
    return { errors: { email: [emailError] } };
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    return { errors: { password: [passwordError] } };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    if (error.message.toLowerCase().includes('already registered')) {
      return {
        errors: {
          email: ['This email is already registered. Try logging in instead.'],
        },
      };
    }
    return { message: error.message };
  }

  return {
    success: true,
    message:
      'Account created! Check your email for a verification link before logging in.',
  };
}

export async function login(
  _state: AuthState | undefined,
  formData: FormData
): Promise<AuthState> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  const emailError = validateEmail(email);
  if (emailError) {
    return { errors: { email: [emailError] } };
  }

  if (!password || !password.trim()) {
    return { errors: { password: ['Password is required.'] } };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (
      error.message.toLowerCase().includes('invalid login credentials') ||
      error.message.toLowerCase().includes('email not confirmed')
    ) {
      return {
        message:
          'Invalid email or password. If you just signed up, please verify your email first.',
      };
    }
    return { message: error.message };
  }

  return { success: true, redirectTo: '/dashboard' };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
