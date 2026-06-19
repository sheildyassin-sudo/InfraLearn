export interface ValidationErrors {
  email?: string[];
  password?: string[];
  username?: string[];
  bio?: string[];
  full_name?: string[];
  [key: string]: string[] | undefined;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationErrors;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-z0-9_]+$/;

export function validateEmail(email: string): string | null {
  if (!email || !email.trim()) {
    return 'Email is required.';
  }
  if (!EMAIL_REGEX.test(email)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validatePassword(password: string, options?: { min?: number; max?: number }): string | null {
  const min = options?.min ?? 6;
  if (!password || password.length < min) {
    return `Password must be at least ${min} characters long.`;
  }
  return null;
}

export function validateUsername(username: string): string | null {
  if (!username || !username.trim()) {
    return null;
  }
  if (username.length < 3) {
    return 'Username must be at least 3 characters.';
  }
  if (username.length > 30) {
    return 'Username must be 30 characters or fewer.';
  }
  if (!USERNAME_REGEX.test(username)) {
    return 'Username can only contain lowercase letters, numbers, and underscores.';
  }
  return null;
}

export function validateBio(bio: string, maxLength = 200): string | null {
  if (!bio || !bio.trim()) {
    return null;
  }
  if (bio.length > maxLength) {
    return `Bio must be ${maxLength} characters or fewer.`;
  }
  return null;
}

export function validateProfileInput(
  input: {
    full_name?: string;
    username?: string;
    bio?: string;
  }
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (input.full_name && input.full_name.length > 100) {
    errors.full_name = ['Name must be 100 characters or fewer.'];
  }

  if (input.username) {
    const usernameError = validateUsername(input.username);
    if (usernameError) {
      errors.username = [usernameError];
    }
  }

  if (input.bio) {
    const bioError = validateBio(input.bio);
    if (bioError) {
      errors.bio = [bioError];
    }
  }

  return errors;
}
