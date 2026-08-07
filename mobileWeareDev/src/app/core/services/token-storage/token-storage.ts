import { Preferences } from '@capacitor/preferences';
import { Injectable } from '@angular/core';

const KEYS = {
  access: 'access_token',
  refresh: 'refresh_token',
  user: 'user_profile',
};

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  async getAccessToken(): Promise<string | null> {
    return (await Preferences.get({ key: KEYS.access })).value;
  }
  async getRefreshToken(): Promise<string | null> {
    return (await Preferences.get({ key: KEYS.refresh })).value;
  }
  async setTokens(access: string, refresh?: string): Promise<void> {
    await Preferences.set({ key: KEYS.access, value: access });
    if (refresh) await Preferences.set({ key: KEYS.refresh, value: refresh });
  }
  async setUser(user: unknown): Promise<void> {
    await Preferences.set({ key: KEYS.user, value: JSON.stringify(user) });
  }
  async getUser<T>(): Promise<T | null> {
    const { value } = await Preferences.get({ key: KEYS.user });
    return value ? (JSON.parse(value) as T) : null;
  }
  async clear(): Promise<void> {
    await Preferences.remove({ key: KEYS.access });
    await Preferences.remove({ key: KEYS.refresh });
    await Preferences.remove({ key: KEYS.user });
  }
}