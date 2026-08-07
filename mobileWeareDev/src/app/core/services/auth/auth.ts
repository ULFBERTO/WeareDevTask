import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { ApiService } from '../api/api';
import { TokenStorageService } from '../token-storage/token-storage';
import { LoginResponse, RefreshResponse, UserProfile } from '../../interfaces/user-profile.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  accessToken: string | null = null;

  private refreshing: Promise<boolean> | null = null;

  constructor(
    private api: ApiService,
    private storage: TokenStorageService,
    private router: Router,
  ) { }

  async restoreSession(): Promise<UserProfile | null> {
    this.accessToken = await this.storage.getAccessToken();
    if (!this.accessToken) return null;
    return (await this.storage.getUser<UserProfile>()) ?? (await this.loadProfile());
  }

  async login(username: string, password: string): Promise<UserProfile> {
    const res = await lastValueFrom(
      this.api.postRaw<LoginResponse>('/api/auth/login/', { username, password })
    );
    await this.storage.setTokens(res.access, res.refresh);
    this.accessToken = res.access;
    return this.loadProfile();
  }

  async ensureValidToken(): Promise<string | null> {
    const token = this.accessToken ?? (await this.storage.getAccessToken());
    if (!token) return null;
    const secondsLeft = this.secondsToExpiry(token);
    if (secondsLeft > 60) return token;
    return (await this.refresh()) ? this.accessToken : null;
  }

  async refresh(): Promise<boolean> {
    if (!this.refreshing) {
      this.refreshing = this.doRefresh().finally(() => (this.refreshing = null));
    }
    return this.refreshing;
  }

  private async doRefresh(): Promise<boolean> {
    const refreshToken = await this.storage.getRefreshToken();
    if (!refreshToken) return false;
    try {
      const res = await lastValueFrom(
        this.api.postRaw<RefreshResponse>('/api/auth/refresh/', { refresh: refreshToken })
      );
      await this.storage.setTokens(res.access, res.refresh);
      this.accessToken = res.access;
      return true;
    } catch {
      await this.logout();
      return false;
    }
  }

  async loadProfile(): Promise<UserProfile> {
    const res = await lastValueFrom(this.api.get<UserProfile>('/api/auth/profile/'));
    const profile = res.data;
    await this.storage.setUser(profile);
    return profile;
  }

  async getProfile(): Promise<UserProfile | null> {
    return this.storage.getUser<UserProfile>();
  }

  async logout(): Promise<void> {
    await this.storage.clear();
    this.accessToken = null;
    this.router.navigate(['/auth/login']);
  }

  private secondsToExpiry(token: string): number {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return (payload.exp ?? 0) - Math.floor(Date.now() / 1000);
    } catch {
      return 0;
    }
  }
}