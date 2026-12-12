import { useEffect, useState } from 'react';
import {
  getEffectiveProfileConfig,
  PROFILE_OVERRIDES_KEY,
  PROFILE_UPDATED_EVENT,
} from '../services/profileStore';

export function useProfileConfig() {
  const [profile, setProfile] = useState(() => getEffectiveProfileConfig());

  useEffect(() => {
    const sync = () => setProfile(getEffectiveProfileConfig());

    const handleStorage = (e: StorageEvent) => {
      if (e.key === PROFILE_OVERRIDES_KEY || e.key === null) {
        sync();
      }
    };

    window.addEventListener(PROFILE_UPDATED_EVENT, sync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, sync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return profile;
}
