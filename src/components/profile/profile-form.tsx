"use client";

import { useActionState, useRef, useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  updateProfile,
  updateAvatarUrl,
  deleteAvatarAction,
} from "@/lib/actions/profile";
import { createClient } from "@/lib/supabase/client";
import { AVATAR_BUCKET, AVATAR_CONFIG } from "@/lib/storage";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AvatarUpload } from "@/components/ui/avatar";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Save, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const countries = [
  { value: "AF", label: "Afghanistan" },
  { value: "AL", label: "Albania" },
  { value: "DZ", label: "Algeria" },
  { value: "AD", label: "Andorra" },
  { value: "AO", label: "Angola" },
  { value: "AG", label: "Antigua and Barbuda" },
  { value: "AR", label: "Argentina" },
  { value: "AM", label: "Armenia" },
  { value: "AU", label: "Australia" },
  { value: "AT", label: "Austria" },
  { value: "AZ", label: "Azerbaijan" },
  { value: "BS", label: "Bahamas" },
  { value: "BH", label: "Bahrain" },
  { value: "BD", label: "Bangladesh" },
  { value: "BB", label: "Barbados" },
  { value: "BY", label: "Belarus" },
  { value: "BE", label: "Belgium" },
  { value: "BZ", label: "Belize" },
  { value: "BJ", label: "Benin" },
  { value: "BT", label: "Bhutan" },
  { value: "BO", label: "Bolivia" },
  { value: "BA", label: "Bosnia and Herzegovina" },
  { value: "BW", label: "Botswana" },
  { value: "BR", label: "Brazil" },
  { value: "BN", label: "Brunei" },
  { value: "BG", label: "Bulgaria" },
  { value: "BF", label: "Burkina Faso" },
  { value: "BI", label: "Burundi" },
  { value: "CV", label: "Cabo Verde" },
  { value: "KH", label: "Cambodia" },
  { value: "CM", label: "Cameroon" },
  { value: "CA", label: "Canada" },
  { value: "CF", label: "Central African Republic" },
  { value: "TD", label: "Chad" },
  { value: "CL", label: "Chile" },
  { value: "CN", label: "China" },
  { value: "CO", label: "Colombia" },
  { value: "KM", label: "Comoros" },
  { value: "CG", label: "Congo" },
  { value: "CD", label: "DR Congo" },
  { value: "CR", label: "Costa Rica" },
  { value: "CI", label: "Côte d'Ivoire" },
  { value: "HR", label: "Croatia" },
  { value: "CU", label: "Cuba" },
  { value: "CY", label: "Cyprus" },
  { value: "CZ", label: "Czech Republic" },
  { value: "DK", label: "Denmark" },
  { value: "DJ", label: "Djibouti" },
  { value: "DM", label: "Dominica" },
  { value: "DO", label: "Dominican Republic" },
  { value: "EC", label: "Ecuador" },
  { value: "EG", label: "Egypt" },
  { value: "SV", label: "El Salvador" },
  { value: "GQ", label: "Equatorial Guinea" },
  { value: "ER", label: "Eritrea" },
  { value: "EE", label: "Estonia" },
  { value: "SZ", label: "Eswatini" },
  { value: "ET", label: "Ethiopia" },
  { value: "FJ", label: "Fiji" },
  { value: "FI", label: "Finland" },
  { value: "FR", label: "France" },
  { value: "GA", label: "Gabon" },
  { value: "GM", label: "Gambia" },
  { value: "GE", label: "Georgia" },
  { value: "DE", label: "Germany" },
  { value: "GH", label: "Ghana" },
  { value: "GR", label: "Greece" },
  { value: "GD", label: "Grenada" },
  { value: "GT", label: "Guatemala" },
  { value: "GN", label: "Guinea" },
  { value: "GW", label: "Guinea-Bissau" },
  { value: "GY", label: "Guyana" },
  { value: "HT", label: "Haiti" },
  { value: "HN", label: "Honduras" },
  { value: "HU", label: "Hungary" },
  { value: "IS", label: "Iceland" },
  { value: "IN", label: "India" },
  { value: "ID", label: "Indonesia" },
  { value: "IR", label: "Iran" },
  { value: "IQ", label: "Iraq" },
  { value: "IE", label: "Ireland" },
  { value: "IL", label: "Israel" },
  { value: "IT", label: "Italy" },
  { value: "JM", label: "Jamaica" },
  { value: "JP", label: "Japan" },
  { value: "JO", label: "Jordan" },
  { value: "KZ", label: "Kazakhstan" },
  { value: "KE", label: "Kenya" },
  { value: "KI", label: "Kiribati" },
  { value: "KP", label: "North Korea" },
  { value: "KR", label: "South Korea" },
  { value: "KW", label: "Kuwait" },
  { value: "KG", label: "Kyrgyzstan" },
  { value: "LA", label: "Laos" },
  { value: "LV", label: "Latvia" },
  { value: "LB", label: "Lebanon" },
  { value: "LS", label: "Lesotho" },
  { value: "LR", label: "Liberia" },
  { value: "LY", label: "Libya" },
  { value: "LI", label: "Liechtenstein" },
  { value: "LT", label: "Lithuania" },
  { value: "LU", label: "Luxembourg" },
  { value: "MG", label: "Madagascar" },
  { value: "MW", label: "Malawi" },
  { value: "MY", label: "Malaysia" },
  { value: "MV", label: "Maldives" },
  { value: "ML", label: "Mali" },
  { value: "MT", label: "Malta" },
  { value: "MH", label: "Marshall Islands" },
  { value: "MR", label: "Mauritania" },
  { value: "MU", label: "Mauritius" },
  { value: "MX", label: "Mexico" },
  { value: "FM", label: "Micronesia" },
  { value: "MD", label: "Moldova" },
  { value: "MC", label: "Monaco" },
  { value: "MN", label: "Mongolia" },
  { value: "ME", label: "Montenegro" },
  { value: "MA", label: "Morocco" },
  { value: "MZ", label: "Mozambique" },
  { value: "MM", label: "Myanmar" },
  { value: "NA", label: "Namibia" },
  { value: "NR", label: "Nauru" },
  { value: "NP", label: "Nepal" },
  { value: "NL", label: "Netherlands" },
  { value: "NZ", label: "New Zealand" },
  { value: "NI", label: "Nicaragua" },
  { value: "NE", label: "Niger" },
  { value: "NG", label: "Nigeria" },
  { value: "MK", label: "North Macedonia" },
  { value: "NO", label: "Norway" },
  { value: "OM", label: "Oman" },
  { value: "PK", label: "Pakistan" },
  { value: "PW", label: "Palau" },
  { value: "PS", label: "Palestine" },
  { value: "PA", label: "Panama" },
  { value: "PG", label: "Papua New Guinea" },
  { value: "PY", label: "Paraguay" },
  { value: "PE", label: "Peru" },
  { value: "PH", label: "Philippines" },
  { value: "PL", label: "Poland" },
  { value: "PT", label: "Portugal" },
  { value: "QA", label: "Qatar" },
  { value: "RO", label: "Romania" },
  { value: "RU", label: "Russia" },
  { value: "RW", label: "Rwanda" },
  { value: "KN", label: "Saint Kitts and Nevis" },
  { value: "LC", label: "Saint Lucia" },
  { value: "VC", label: "Saint Vincent and the Grenadines" },
  { value: "WS", label: "Samoa" },
  { value: "SM", label: "San Marino" },
  { value: "ST", label: "São Tomé and Príncipe" },
  { value: "SA", label: "Saudi Arabia" },
  { value: "SN", label: "Senegal" },
  { value: "RS", label: "Serbia" },
  { value: "SC", label: "Seychelles" },
  { value: "SL", label: "Sierra Leone" },
  { value: "SG", label: "Singapore" },
  { value: "SK", label: "Slovakia" },
  { value: "SI", label: "Slovenia" },
  { value: "SB", label: "Solomon Islands" },
  { value: "SO", label: "Somalia" },
  { value: "ZA", label: "South Africa" },
  { value: "SS", label: "South Sudan" },
  { value: "ES", label: "Spain" },
  { value: "LK", label: "Sri Lanka" },
  { value: "SD", label: "Sudan" },
  { value: "SR", label: "Suriname" },
  { value: "SE", label: "Sweden" },
  { value: "CH", label: "Switzerland" },
  { value: "SY", label: "Syria" },
  { value: "TW", label: "Taiwan" },
  { value: "TJ", label: "Tajikistan" },
  { value: "TZ", label: "Tanzania" },
  { value: "TH", label: "Thailand" },
  { value: "TL", label: "Timor-Leste" },
  { value: "TG", label: "Togo" },
  { value: "TO", label: "Tonga" },
  { value: "TT", label: "Trinidad and Tobago" },
  { value: "TN", label: "Tunisia" },
  { value: "TR", label: "Turkey" },
  { value: "TM", label: "Turkmenistan" },
  { value: "TV", label: "Tuvalu" },
  { value: "UG", label: "Uganda" },
  { value: "UA", label: "Ukraine" },
  { value: "AE", label: "United Arab Emirates" },
  { value: "GB", label: "United Kingdom" },
  { value: "US", label: "United States" },
  { value: "UY", label: "Uruguay" },
  { value: "UZ", label: "Uzbekistan" },
  { value: "VU", label: "Vanuatu" },
  { value: "VA", label: "Vatican City" },
  { value: "VE", label: "Venezuela" },
  { value: "VN", label: "Vietnam" },
  { value: "YE", label: "Yemen" },
  { value: "ZM", label: "Zambia" },
  { value: "ZW", label: "Zimbabwe" },
];

const genders = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "non-binary", label: "Non-binary" },
  { value: "prefer-not", label: "Prefer not to say" },
];

interface AccountInfoProps {
  label: string;
  value: string | React.ReactNode;
  monospace?: boolean;
}

function AccountInfo({ label, value, monospace = false }: AccountInfoProps) {
  return (
    <div>
      <p className="text-xs font-medium text-muted uppercase tracking-wider">
        {label}
      </p>
      <p className={cn("mt-1 text-sm text-foreground", monospace && "font-mono truncate")}>
        {value}
      </p>
    </div>
  );
}

interface ProfileFormProps {
  userId: string;
  email: string;
  initialFullName: string;
  initialUsername: string;
  initialBio: string;
  initialCountry: string;
  initialGender: string;
  avatarUrl: string | null;
  verified: boolean;
  createdAt: string;
  lastSignIn: string | null;
}

export function ProfileForm({
  userId,
  email,
  initialFullName,
  initialUsername,
  initialBio,
  initialCountry,
  initialGender,
  avatarUrl,
  verified,
  createdAt,
  lastSignIn,
}: ProfileFormProps) {
  const router = useRouter();
  const [profileState, profileAction, profilePending] = useActionState(
    updateProfile,
    undefined,
  );
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [currentAvatarUrl, setCurrentAvatarUrl] = useState<string | null>(avatarUrl);

  const [fullName, setFullName] = useState(initialFullName);
  const [username, setUsername] = useState(initialUsername);
  const [bio, setBio] = useState(initialBio);
  const [country, setCountry] = useState(initialCountry);
  const [gender, setGender] = useState(initialGender);

  const isDirty = useMemo(
    () =>
      fullName !== initialFullName ||
      username !== initialUsername ||
      bio !== initialBio ||
      country !== initialCountry ||
      gender !== initialGender,
    [
      fullName, username, bio, country, gender,
      initialFullName, initialUsername, initialBio, initialCountry, initialGender,
    ],
  );

  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  useEffect(() => {
    if (profileState?.success) {
      setShowSaveSuccess(true);
      const timer = setTimeout(() => setShowSaveSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [profileState?.success]);

  const errorMessage =
    profileState?.message && !profileState?.success && !profilePending
      ? profileState.message
      : null;

  const lastSubmittedRef = useRef<{
    full_name: string;
    username: string;
    bio: string;
    country: string;
    gender: string;
  } | null>(null);

  useEffect(() => {
    if (profileState?.success && lastSubmittedRef.current) {
      setFullName(lastSubmittedRef.current.full_name);
      setUsername(lastSubmittedRef.current.username);
      setBio(lastSubmittedRef.current.bio);
      setCountry(lastSubmittedRef.current.country);
      setGender(lastSubmittedRef.current.gender);
    }
  }, [profileState?.success]);

  const handleAvatarClick = () => {
    if (!isAvatarUploading) {
      avatarInputRef.current?.click();
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarError(null);

    if (file.size > AVATAR_CONFIG.maxSizeBytes) {
      setAvatarError(`File must be smaller than ${AVATAR_CONFIG.maxSizeDisplay}`);
      return;
    }

    if (!(AVATAR_CONFIG.allowedTypes as readonly string[]).includes(file.type)) {
      setAvatarError('Only JPEG, PNG, and WebP images are allowed.');
      return;
    }

    setIsAvatarUploading(true);

    try {
      const path = AVATAR_CONFIG.path(userId);
      const supabase = createClient();

      const { error: uploadError } = await supabase.storage
        .from(AVATAR_BUCKET)
        .upload(path, file, { upsert: true });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);

      const url = `${publicUrl}?t=${Date.now()}`;

      const result = await updateAvatarUrl(url);
      if (!result.success) throw new Error(result.message);

      setCurrentAvatarUrl(url);
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed';
      setAvatarError(message);
    } finally {
      setIsAvatarUploading(false);
      if (avatarInputRef.current) {
        avatarInputRef.current.value = '';
      }
    }
  };

  const handleDeleteAvatar = async () => {
    setAvatarError(null);
    setIsAvatarUploading(true);

    try {
      const path = AVATAR_CONFIG.path(userId);
      const supabase = createClient();

      const { error: deleteError } = await supabase.storage
        .from(AVATAR_BUCKET)
        .remove([path]);

      if (deleteError && !deleteError.message.includes('not found')) {
        throw deleteError;
      }

      const result = await deleteAvatarAction();
      if (!result.success) throw new Error(result.message);

      setCurrentAvatarUrl(null);
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Delete failed';
      setAvatarError(message);
    } finally {
      setIsAvatarUploading(false);
    }
  };

  const handleProfileSubmit = (formData: FormData) => {
    lastSubmittedRef.current = {
      full_name: formData.get("full_name") as string ?? "",
      username: formData.get("username") as string ?? "",
      bio: formData.get("bio") as string ?? "",
      country: formData.get("country") as string ?? "",
      gender: formData.get("gender") as string ?? "",
    };
    profileAction(formData);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Profile
        </h1>
        <p className="text-sm text-muted">Manage your account settings</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Avatar</CardTitle>
          <CardDescription>Click to upload a new photo</CardDescription>
        </CardHeader>
        <CardContent>
          {avatarError && (
            <Alert variant="error" className="mb-4">
              {avatarError}
            </Alert>
          )}
          <div className="flex items-center gap-5">
            <div onClick={handleAvatarClick} className="cursor-pointer">
              <AvatarUpload
                src={currentAvatarUrl}
                name={fullName || email}
                uploading={isAvatarUploading}
              />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                {fullName || email.split("@")[0]}
              </p>
              <p className="text-xs text-muted">
                JPG, PNG, or WebP. Max 2MB.
              </p>
              {currentAvatarUrl && (
                <button
                  type="button"
                  onClick={handleDeleteAvatar}
                  disabled={isAvatarUploading}
                  className="flex items-center gap-1 text-xs text-error hover:text-error/80 transition-colors disabled:opacity-50"
                >
                  {isAvatarUploading ? (
                    <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <Trash2 className="h-3 w-3" />
                  )}
                  {isAvatarUploading ? 'Removing...' : 'Remove'}
                </button>
              )}
            </div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>
            Update your profile details
          </CardDescription>
        </CardHeader>
        <CardContent>
        <form action={handleProfileSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              id="full_name"
              name="full_name"
              label="Full name"
              placeholder="Jane Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={profileState?.errors?.full_name?.[0]}
              hint="Your display name"
            />
            <Input
              id="username"
              name="username"
              label="Username"
              placeholder="janedoe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              error={profileState?.errors?.username?.[0]}
              hint="3-30 chars, lowercase, numbers, underscores"
            />
          </div>

          <Textarea
            id="bio"
            name="bio"
            label="Bio"
            placeholder="Tell us about yourself..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            error={profileState?.errors?.bio?.[0]}
            hint="200 characters max"
            rows={3}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              id="country"
              name="country"
              label="Country"
              options={countries}
              placeholder="Select country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
            <Select
              id="gender"
              name="gender"
              label="Gender"
              options={genders}
              placeholder="Select gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-3">
            {errorMessage && (
              <Alert variant="error">{errorMessage}</Alert>
            )}
            {showSaveSuccess && (
              <Alert variant="success">Profile updated successfully.</Alert>
            )}
            <div className="flex items-center justify-end gap-3">
              {isDirty && !profilePending && (
                <span className="text-xs text-muted">Unsaved changes</span>
              )}
              <Button
                type="submit"
                disabled={!isDirty || profilePending}
                loading={profilePending}
                icon={!profilePending && showSaveSuccess ? undefined : <Save className="h-4 w-4" />}
                variant={showSaveSuccess ? 'secondary' : 'primary'}
              >
                {profilePending
                  ? 'Saving...'
                  : showSaveSuccess
                    ? 'Saved!'
                    : isDirty
                      ? 'Save changes'
                      : 'No changes'}
              </Button>
            </div>
          </div>
        </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Your account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <AccountInfo
            label="Email"
            value={
              <span className="flex items-center gap-2">
                {email}
                {verified ? (
                  <Badge variant="success">Verified</Badge>
                ) : (
                  <Badge variant="warning">Unverified</Badge>
                )}
              </span>
            }
          />
          <AccountInfo label="User ID" value={userId} monospace />
          <AccountInfo
            label="Joined"
            value={
              createdAt
                ? new Date(createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "N/A"
            }
          />
          <AccountInfo
            label="Last sign in"
            value={
              lastSignIn
                ? new Date(lastSignIn).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "N/A"
            }
          />
        </div>
        </CardContent>
      </Card>
    </div>
  );
}
