export const AVATAR_BUCKET = 'avatars' as const;

export const AVATAR_CONFIG = {
  maxSizeBytes: 2 * 1024 * 1024,
  maxSizeDisplay: '2MB',
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  allowedExtensions: ['jpg', 'jpeg', 'png', 'webp'],
  path: (userId: string) => `${userId}/avatar`,
} as const;
