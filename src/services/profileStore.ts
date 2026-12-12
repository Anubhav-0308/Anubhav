import { PROFILE_CONFIG, type ProfileConfig } from '../config/profile';

export const PROFILE_OVERRIDES_KEY = 'portfolio_profile_overrides';
export const PROFILE_UPDATED_EVENT = 'portfolio-profile-updated';

export type EditableProfileData = Pick<
  ProfileConfig,
  | 'name'
  | 'brandName'
  | 'tagline'
  | 'rotatingTitles'
  | 'heroIntro'
  | 'primaryInterests'
  | 'email'
  | 'githubUrl'
  | 'linkedinUrl'
  | 'instagramUrl'
  | 'xUrl'
  | 'availability'
  | 'floatingTechLabels'
  | 'about'
> & {
  customPhotoUrl?: string | null;
};

export function getProfileOverrides(): Partial<EditableProfileData> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(PROFILE_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<EditableProfileData>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getEffectiveProfileConfig(): ProfileConfig & { customPhotoUrl?: string | null } {
  const overrides = getProfileOverrides();
  return {
    ...PROFILE_CONFIG,
    ...overrides,
    availability: {
      ...PROFILE_CONFIG.availability,
      ...(overrides.availability ?? {}),
    },
    about: {
      ...PROFILE_CONFIG.about,
      ...(overrides.about ?? {}),
    },
  };
}

export function saveProfileOverrides(data: EditableProfileData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PROFILE_OVERRIDES_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
}

export function resetProfileOverrides(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(PROFILE_OVERRIDES_KEY);
  window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
}
