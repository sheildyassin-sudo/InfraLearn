"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export interface AuthState {
  errors?: {
    email?: string[];
    password?: string[];
  };
  message?: string;
  success?: boolean;
  redirectTo?: string;
}

function validateEmail(email: string): string | null {
  if (!email || !email.includes("@")) {
    return "Please enter a valid email address.";
  }
  return null;
}

function validatePassword(password: string): string | null {
  if (!password || password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  return null;
}

export async function signup(
  _state: AuthState | undefined,
  formData: FormData,
): Promise<AuthState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const emailError = validateEmail(email);
  if (emailError) {
    return {
      errors: {
        email: [emailError],
      },
    };
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    return {
      errors: {
        password: [passwordError],
      },
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    if (error.message.includes("already registered")) {
      return {
        errors: {
          email: ["This email is already registered. Try logging in instead."],
        },
      };
    }
    return {
      message: error.message,
    };
  }

  return {
    success: true,
    message:
      "Account created! Check your email for a verification link before logging in.",
  };
}

export async function login(
  _state: AuthState | undefined,
  formData: FormData,
): Promise<AuthState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const emailError = validateEmail(email);
  if (emailError) {
    return {
      errors: {
        email: [emailError],
      },
    };
  }

  if (!password) {
    return {
      errors: {
        password: ["Password is required."],
      },
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (
      error.message.includes("Invalid login credentials") ||
      error.message.includes("Email not confirmed")
    ) {
      return {
        message:
          "Invalid email or password. If you just signed up, please verify your email first.",
      };
    }
    return {
      message: error.message,
    };
  }

  return { success: true, redirectTo: "/dashboard" };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
